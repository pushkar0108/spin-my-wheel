import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import RightPanel from "./RightPanel";
import WheelComponentWrapper from './WheelComponent';
import Confetti from './Confetti';

import { toggleMuteWheel, setShowResultModal } from "../redux/features/appSlice";

const FullscreenWheel = ({}) => {
  const dispatch = useDispatch();
  const handle = useFullScreenHandle();

  const { showConfetti, fullScreenCounter, muteWheel, isLoading, showResultModal, results } = useSelector((state) => state.app);

  const [collapsed, setCollapsed] = useState(false);
  // Guards the persistence effect: don't write to localStorage until the
  // saved value has been read back on mount.
  const hydrated = useRef(false);

  useEffect(() => {
    if (localStorage.getItem('pw-sidebar-collapsed') === '1') setCollapsed(true);
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (hydrated.current) {
      localStorage.setItem('pw-sidebar-collapsed', collapsed ? '1' : '0');
    }
    // spin-wheel only re-measures its container on window resize; the collapse
    // resizes the wheel column without one, so fire it manually.
    window.dispatchEvent(new Event('resize'));
  }, [collapsed]);

  useEffect(() => {
    if (!handle.active && fullScreenCounter) {
      handle.enter();
    }
  }, [fullScreenCounter]);

  const winner = results[0];
  const winnerLabel = Array.isArray(winner) ? winner[0] : winner;

  return (
    <FullScreen handle={handle}>
      <div id="fullscreen-container">
        <main className={`main${collapsed ? ' is-collapsed' : ''}`} id="mainLayout">
          <section className="wheel-section">
            <div className="wheel-controls">
              <label className="toggle">
                <input
                  type="checkbox"
                  id="muteToggle"
                  checked={muteWheel}
                  onChange={() => dispatch(toggleMuteWheel())}
                />
                <span className="toggle-track"></span>
                <span className="toggle-label">Mute Wheel</span>
              </label>
            </div>

            <div className="wheel-card">
              <div className="wheel-wrap">
                <div className="wheel-pointer" aria-hidden="true"></div>
                <WheelComponentWrapper isLoading={isLoading} />
              </div>
            </div>
          </section>

          <RightPanel onCollapse={() => setCollapsed(true)} collapsed={collapsed} />

          <button
            type="button"
            className="sidebar-expand-btn"
            id="sidebarExpandBtn"
            aria-label="Show sidebar"
            onClick={() => setCollapsed(false)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
            Show panel
          </button>
        </main>

        { showConfetti && <Confetti /> }

        { showResultModal && (
          <div className="result-modal" id="resultModal" role="dialog" aria-modal="true">
            <div
              className="result-modal__backdrop"
              onClick={() => dispatch(setShowResultModal(false))}
            ></div>
            <div className="result-modal__card">
              <div className="result-modal__confetti" aria-hidden="true"></div>
              <p className="result-modal__label">Winner</p>
              <h2 className="result-modal__value" id="modalWinner">{winnerLabel}</h2>
              <button
                type="button"
                className="btn btn--accent btn--lg"
                onClick={() => dispatch(setShowResultModal(false))}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </FullScreen>
  )
};

export default FullscreenWheel;
