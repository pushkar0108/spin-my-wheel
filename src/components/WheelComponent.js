import { useEffect, useRef, useState, useCallback } from 'react';
import { useDispatch, useSelector } from "react-redux";
import useSound from 'use-sound';
import winnerAudioFile from '../../public/sounds/winner.mp3';
import { WHEEL_COLORS, PALETTES, SPINNING_SOUNDS } from '../config/constants';
// Parked: the spin-wheel library is intentionally no longer used for
// rendering — the custom reference renderer below replaces it — but the
// package stays installed and this import is kept here for reference.
// import { Wheel } from "spin-wheel/dist/spin-wheel-esm.js";
import { addResult, setShowConfetti } from "../redux/features/appSlice";

/* ==========================================================================
   Canvas renderer ported from ui-reference/ui-reference-app.js ("soft3d"
   style): per-slice radial gradients, white hub, bold rotated labels,
   outer border rings. Pure functions — all state comes in as arguments.
   ========================================================================== */

const WHEEL_LABEL_WEIGHT = 800;

function normalizeAngle(angle) {
  const tau = Math.PI * 2;
  return ((angle % tau) + tau) % tau;
}

function lightenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((num >> 16) & 255) + amount);
  const g = Math.min(255, ((num >> 8) & 255) + amount);
  const b = Math.min(255, (num & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

function darkenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((num >> 16) & 255) - amount);
  const g = Math.max(0, ((num >> 8) & 255) - amount);
  const b = Math.max(0, (num & 255) - amount);
  return `rgb(${r},${g},${b})`;
}

function truncateLabel(label, max = 14) {
  return label.length > max ? label.slice(0, max - 1) + '…' : label;
}

function getWheelLabelFontSize(size) {
  return Math.max(13, Math.round(size * 0.034));
}

function drawEmptyWheel(ctx, cx, cy, radius, dark) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = dark ? '#1a2233' : '#f1f5f9';
  ctx.fill();
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.08)' : '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = dark ? '#64748b' : '#94a3b8';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Add items', cx, cy);
}

function drawHub(ctx, cx, cy, hubRadius, dark) {
  ctx.beginPath();
  ctx.arc(cx, cy, hubRadius, 0, Math.PI * 2);
  ctx.fillStyle = dark ? '#131926' : '#ffffff';
  ctx.fill();
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.1)' : '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawSliceLabel(ctx, start, slice, cx, cy, radius, label, opts = {}) {
  const {
    color = '#fff',
    fontSize = 13,
    fontWeight = WHEEL_LABEL_WEIGHT,
    shadow = true,
    offset = 20,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(start + slice / 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = color;
  ctx.font = `${fontWeight} ${fontSize}px Inter, sans-serif`;
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 4;
  }
  ctx.fillText(label, radius - offset, 4);
  ctx.restore();
}

function drawWheelSoft3d(ctx, active, rotation, cx, cy, radius, slice, dark, size, colors) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
  ctx.fillStyle = dark ? '#0f1419' : '#e2e8f0';
  ctx.fill();

  active.forEach((item, i) => {
    const start = rotation + i * slice - Math.PI / 2;
    const end = start + slice;
    const base = colors[i % colors.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();

    const mid = start + slice / 2;
    const gx = cx + Math.cos(mid) * radius * 0.35;
    const gy = cy + Math.sin(mid) * radius * 0.35;
    const grad = ctx.createRadialGradient(gx, gy, 0, cx, cy, radius);
    grad.addColorStop(0, lightenColor(base, 28));
    grad.addColorStop(0.55, base);
    grad.addColorStop(1, darkenColor(base, 18));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawSliceLabel(ctx, start, slice, cx, cy, radius, truncateLabel(item.label), {
      fontSize: getWheelLabelFontSize(size),
    });
  });

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.08)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export default function WheelComponentWrapper({ isLoading }) {
  // Renders inside the reference's .wheel-wrap, which supplies the square
  // footprint (aspect-ratio: 1) — children just fill it. The canvas stays
  // mounted during AI generation; loading feedback is an overlay on top.
  return (
    <>
      <WheelComponent />
      {isLoading && (
        <div className="wheel-loading-overlay" role="status">
          <div className="wheel-loading-overlay__spinner" aria-hidden="true"></div>
          <span className="wheel-loading-overlay__label">Creating your wheel…</span>
        </div>
      )}
    </>
  )
}

export function WheelComponent() {
  const dispatch = useDispatch();
  const {
    segments, selectedPalette, spinningSoundIndex, spinningSoundVolume, muteWheel, isLoading,
  } = useSelector((state) => state.app);

  const canvasRef = useRef(null);
  // rotation/spinning live in refs so the rAF spin loop never forces React
  // re-renders mid-animation; only the button's disabled flag is state.
  const rotationRef = useRef(0);
  const spinningRef = useRef(false);
  const spinFrameRef = useRef(null);
  const itemsRef = useRef([]);
  const tuplesRef = useRef([]);
  const colorsRef = useRef(WHEEL_COLORS);
  const [isSpinning, setIsSpinning] = useState(false);

  const visibleSegments = segments.filter(segment => segment[1]);
  itemsRef.current = visibleSegments.map(segment => ({ label: segment[0] }));
  tuplesRef.current = visibleSegments;

  // Slice colors come from the Wheel Settings palette picker; fall back to
  // the reference palette if the selection is missing or empty.
  const palette = PALETTES[selectedPalette];
  colorsRef.current = Array.isArray(palette) && palette.length ? palette : WHEEL_COLORS;

  const [play, { sound, stop }] = useSound(
    SPINNING_SOUNDS[spinningSoundIndex][1], {
    soundEnabled: !muteWheel,
    volume: spinningSoundVolume,
  });

  useEffect(() => {
    sound && sound.volume(muteWheel ? 0 : spinningSoundVolume);
  }, [muteWheel]);

  // Winner sound is preloaded once on mount so playback at spin completion
  // is instant (creating/loading it at play time added audible lag).
  const winnerAudioRef = useRef(null);
  // Mute is read through a ref at completion time — the spin runs 4-5.5s,
  // long enough for the user to toggle mute mid-spin.
  const muteRef = useRef(muteWheel);
  muteRef.current = muteWheel;

  useEffect(() => {
    const audio = new Audio(winnerAudioFile);
    audio.preload = 'auto';
    winnerAudioRef.current = audio;
    return () => {
      audio.pause();
      winnerAudioRef.current = null;
    };
  }, []);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const wrap = canvas.parentElement;
    const displaySize = Math.max(280, Math.floor(wrap?.clientWidth || 520));
    canvas.width = Math.round(displaySize * dpr);
    canvas.height = Math.round(displaySize * dpr);
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = canvas.width / dpr;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 12;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const hubRadius = size * 0.098;

    ctx.clearRect(0, 0, size, size);

    const active = itemsRef.current;
    if (active.length === 0) {
      drawEmptyWheel(ctx, cx, cy, radius, dark);
      return;
    }

    const slice = (Math.PI * 2) / active.length;
    drawWheelSoft3d(ctx, active, rotationRef.current, cx, cy, radius, slice, dark, size, colorsRef.current);
    drawHub(ctx, cx, cy, hubRadius, dark);
  }, []);

  // Canvas setup, wrapper/card resize observation, theme flips, font load.
  useEffect(() => {
    setupCanvas();
    drawWheel();

    let frame = null;
    const redraw = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setupCanvas();
        drawWheel();
      });
    };

    const wrap = canvasRef.current?.parentElement;
    const card = wrap?.closest('.wheel-card');
    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && wrap) {
      observer = new ResizeObserver(redraw);
      observer.observe(wrap);
      if (card) observer.observe(card);
    }
    window.addEventListener('resize', redraw);

    // Redraw with dark palette when Layout stamps data-theme on <html>.
    const themeObserver = new MutationObserver(() => drawWheel());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Labels draw at weight 800; canvas text doesn't trigger CSS font
    // loading, so fetch the face explicitly and repaint once ready.
    if (typeof document !== 'undefined' && document.fonts?.load) {
      document.fonts.load(`${WHEEL_LABEL_WEIGHT} 16px Inter`).then(drawWheel).catch(() => {});
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', redraw);
    };
  }, [setupCanvas, drawWheel]);

  // Any segments or palette change (add/delete/hide/sort/shuffle/AI,
  // Wheel Settings palette pick) repaints instantly.
  useEffect(() => {
    drawWheel();
  }, [segments, selectedPalette, drawWheel]);

  // Cancel a spin animation left running if the component unmounts
  // (e.g. AI generation swaps in the skeleton mid-spin).
  useEffect(() => {
    return () => {
      if (spinFrameRef.current) cancelAnimationFrame(spinFrameRef.current);
    };
  }, []);

  // Reference spin(): random winner, rotation target that parks the
  // winner's slice center under the top pointer (-PI/2), 4-7 extra
  // revolutions over 4000-5500ms with 1-(1-t)^4 easing.
  const handleSpin = () => {
    const active = itemsRef.current;
    if (spinningRef.current || active.length === 0) return;

    spinningRef.current = true;
    setIsSpinning(true);

    // Spin sound starts with the spin; it is stopped in the completion
    // block below, exactly when the wheel stops. Mute/volume/selection are
    // handled by the useSound wiring above.
    play();

    const winnerIndex = Math.floor(Math.random() * active.length);
    const winnerSegment = tuplesRef.current[winnerIndex];
    const slice = (Math.PI * 2) / active.length;
    const desiredRotation = normalizeAngle(-(winnerIndex * slice + slice / 2));
    const currentRotation = normalizeAngle(rotationRef.current);
    let delta = desiredRotation - currentRotation;
    if (delta <= 0) delta += Math.PI * 2;
    // Whole revolutions only — the reference's fractional (4 + rand*3)
    // turns silently landed the pointer off the announced winner.
    const extraSpins = Math.floor(4 + Math.random() * 3) * Math.PI * 2;
    const startRotation = rotationRef.current;
    const endRotation = startRotation + extraSpins + delta;
    const duration = 4000 + Math.random() * 1500;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      rotationRef.current = startRotation + (endRotation - startRotation) * eased;
      drawWheel();

      if (t < 1) {
        spinFrameRef.current = requestAnimationFrame(animate);
      } else {
        rotationRef.current = normalizeAngle(endRotation);
        spinningRef.current = false;
        spinFrameRef.current = null;
        setIsSpinning(false);

        // Wheel stopped: cut the spin sound, fire the winner sound in the
        // same synchronous path that opens the modal (no overlap, no lag).
        stop();
        const winnerAudio = winnerAudioRef.current;
        if (winnerAudio && !muteRef.current) {
          winnerAudio.currentTime = 0;
          winnerAudio.play().catch(() => {});
        }

        // Same side effects the previous wheel's onRest triggered:
        // addResult opens the winner modal + confetti via its reducer.
        dispatch(addResult(winnerSegment));
        setTimeout(() => {
          dispatch(setShowConfetti(false));
        }, 10 * 1000);
      }
    };

    spinFrameRef.current = requestAnimationFrame(animate);
  };

  return (
    <>
      <canvas ref={canvasRef} id="wheelCanvas" aria-label="Spinning wheel" onClick={handleSpin}></canvas>
      <button type="button" className="spin-btn" id="spinBtn" onClick={handleSpin} disabled={isSpinning || isLoading}>Spin</button>
    </>
  )
}
