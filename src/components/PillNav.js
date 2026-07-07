import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Menu, X } from 'lucide-react';

const isExternalLink = (href) =>
  !!href && (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('//') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#')
  );

const isRouterLink = (href) => !!href && !isExternalLink(href);

export const PillNav = ({
  logo,
  logoAlt = 'Logo',
  logoText,
  logoHref,
  items,
  activeHref,
  className = '',
  baseColor = '#F4F4F5',
  pillColor = '#FFFFFF',
  hoveredPillTextColor = '#111111',
  pillTextColor = '#374151',
  accentColor = '#F1334E',
  onMobileMenuClick,
  rightSlot
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const renderLogo = () => {
    if (logo) {
      if (typeof logo === 'string') {
        return (
          <img
            src={logo}
            alt={logoAlt}
            style={{ width: 'var(--logo-size)', height: 'var(--logo-size)' }}
            className="object-contain pointer-events-none rounded-full"
          />
        );
      }
      return (
        <div
          className="flex items-center justify-center"
          style={{ width: 'var(--logo-size)', height: 'var(--logo-size)' }}
        >
          {logo}
        </div>
      );
    }
    // Default logo: a small colorful conic-gradient circle (no external brand mark).
    return (
      <div
        className="rounded-full pointer-events-none"
        style={{
          width: 'var(--logo-size)',
          height: 'var(--logo-size)',
          background: 'conic-gradient(from 180deg, #F1334E, #FF6A3D, #FACC15, #22C55E, #3B82F6, #8B5CF6, #F1334E)'
        }}
      />
    );
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
    onMobileMenuClick?.();
  };

  const isItemActive = (item) => {
    if (!item.href) return false;
    if (activeHref) return activeHref === item.href;
    return router.pathname === item.href;
  };

  // Logo link target: falls back to items[0].href only if logoHref isn't given,
  // since the logo is a distinct concept from the first nav item in this app.
  const resolvedLogoHref = logoHref !== undefined ? logoHref : items[0]?.href;

  const cssVars = {
    '--base': baseColor,
    '--surface': pillColor,
    '--hover-text': hoveredPillTextColor,
    '--pill-text': pillTextColor,
    '--accent': accentColor,
    '--nav-h': '68px',
    '--icon-btn-size': '48px',
    '--logo-size': '44px',
    '--pill-pad-x': '14px',
    '--pill-gap': '28px'
  };

  // Plain-text link: no permanent background; a flat background-color +
  // text-color fade in on hover via a plain CSS transition — no motion, no scale.
  const basePillClasses = "inline-flex items-center whitespace-nowrap no-underline rounded-lg font-medium text-base cursor-pointer border-0 bg-transparent text-[var(--pill-text)] hover:bg-[var(--base)] hover:text-[var(--hover-text)]";
  // Permanent soft highlight variant for a single "featured" item, if one exists.
  const highlightedPillClasses = "relative inline-flex items-center whitespace-nowrap no-underline rounded-full font-semibold text-sm cursor-pointer border-0 px-4 py-2";

  return (
    <div
      className={`relative z-[1000] w-full ${className}`}
      style={{
        ...cssVars,
        borderBottom: '1px solid #F0F0F0',
        boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
      }}
    >
      <nav
        className="w-full flex items-center justify-between py-3.5 px-5"
        aria-label="Primary"
      >
        {/* Left group: logo + brand name */}
        <div className="flex-shrink-0">
          {isRouterLink(resolvedLogoHref) ? (
            <Link
              href={resolvedLogoHref}
              className="group flex items-center gap-2.5 no-underline"
            >
              <span
                className="flex-shrink-0 inline-flex rounded-full transition-transform group-hover:scale-105 group-active:scale-95"
                style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}
              >
                {renderLogo()}
              </span>
              {logoText && (
                <span
                  className="hidden sm:inline-block font-extrabold tracking-tight whitespace-nowrap"
                  style={{ color: '#111111', fontSize: '1.4rem' }}
                >
                  {logoText}
                </span>
              )}
            </Link>
          ) : (
            <a
              href={resolvedLogoHref || '#'}
              className="group flex items-center gap-2.5 no-underline"
            >
              <span
                className="flex-shrink-0 inline-flex rounded-full transition-transform group-hover:scale-105 group-active:scale-95"
                style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}
              >
                {renderLogo()}
              </span>
              {logoText && (
                <span
                  className="hidden sm:inline-block font-extrabold tracking-tight whitespace-nowrap"
                  style={{ color: '#111111', fontSize: '1.4rem' }}
                >
                  {logoText}
                </span>
              )}
            </a>
          )}
        </div>

        {/* Center group: nav links (desktop only), separated from the logo
            and the right-hand cluster via justify-between on <nav> itself. */}
        <div
          className="hidden md:flex items-center min-w-0"
          style={{ gap: 'var(--pill-gap)' }}
        >
          <ul
            role="menubar"
            className="list-none flex items-stretch m-0 p-0 h-full"
            style={{ gap: 'var(--pill-gap)' }}
          >
            {items.map((item) => {
                const isActive = isItemActive(item);
                const isHighlighted = !!item.highlighted;

                const itemClasses = isHighlighted ? highlightedPillClasses : basePillClasses;
                const itemStyle = isHighlighted
                  ? { background: '#FFE9ED', color: 'var(--accent)' }
                  : {
                    paddingLeft: 'var(--pill-pad-x)',
                    paddingRight: 'var(--pill-pad-x)',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    transition: 'background-color 150ms ease, color 150ms ease',
                  };

                const content = (
                  <>
                    {item.label}
                    {isActive && (
                      <span
                        className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-1 h-1 rounded-full"
                        style={{ background: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                    )}
                  </>
                );

                // Items without a real href (Feedback/Share/Settings/etc.) render as a
                // <button> that runs item.onClick, instead of forcing a fake href.
                const isActionItem = !isRouterLink(item.href) && !isExternalLink(item.href) && item.onClick;

                return (
                  <li key={item.label} role="none" className="relative flex items-center">
                    {isActionItem ? (
                      <button
                        type="button"
                        role="menuitem"
                        className={itemClasses}
                        style={itemStyle}
                        aria-label={item.ariaLabel || item.label}
                        onClick={item.onClick}
                      >
                        {content}
                      </button>
                    ) : isRouterLink(item.href) ? (
                      <Link
                        role="menuitem"
                        href={item.href}
                        className={itemClasses}
                        style={itemStyle}
                        aria-label={item.ariaLabel || item.label}
                        onClick={item.onClick}
                      >
                        {content}
                      </Link>
                    ) : (
                      <a
                        role="menuitem"
                        href={item.href}
                        className={itemClasses}
                        style={itemStyle}
                        aria-label={item.ariaLabel || item.label}
                        onClick={item.onClick}
                      >
                        {content}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

        {/* Right group: search / settings / auth (supplied by the caller) + mobile hamburger */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {rightSlot}

        {/* Mobile Hamburger — plain circular icon button, no fill */}
        <button
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
          aria-expanded={isMobileMenuOpen}
          className="md:hidden flex items-center justify-center rounded-full transition-transform active:scale-90 border"
          style={{
            width: 'var(--icon-btn-size)',
            height: 'var(--icon-btn-size)',
            background: 'transparent',
            color: 'var(--pill-text)',
            borderColor: '#E9E7E4'
          }}
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown — white card, plain-text items. Plain CSS
          opacity + max-height transition instead of a JS-driven animation. */}
      <div
        className={`md:hidden absolute top-full left-4 right-4 mt-2 rounded-2xl overflow-hidden shadow-xl z-[999] border transition-[opacity,max-height] duration-200 ease-out ${
          isMobileMenuOpen ? 'opacity-100 max-h-[480px]' : 'opacity-0 max-h-0 pointer-events-none border-transparent'
        }`}
        style={{
          background: 'var(--surface)',
          borderColor: isMobileMenuOpen ? '#E9E7E4' : 'transparent'
        }}
      >
        <ul className="list-none m-0 p-2 flex flex-col gap-1">
          {items.map((item) => {
            const isActive = isItemActive(item);
            const isHighlighted = !!item.highlighted;
            const isActionItem = !isRouterLink(item.href) && !isExternalLink(item.href) && item.onClick;

            const mobileClasses = `block w-full text-left rounded-xl transition-colors duration-150 ease-in-out border-0 bg-transparent cursor-pointer px-4 py-3 ${
              isHighlighted ? 'font-semibold text-sm' : 'font-medium text-base'
            } ${!isActive && !isHighlighted ? 'hover:bg-[var(--base)]' : ''}`;
            const mobileStyle = isHighlighted
              ? { background: '#FFE9ED', color: 'var(--accent)' }
              : isActive
                ? { background: 'var(--base)', color: 'var(--hover-text)' }
                : { color: 'var(--pill-text)' };

            return (
              <li key={item.label}>
                {isActionItem ? (
                  <button
                    type="button"
                    className={mobileClasses}
                    style={mobileStyle}
                    onClick={(e) => {
                      setIsMobileMenuOpen(false);
                      item.onClick(e);
                    }}
                  >
                    {item.label}
                  </button>
                ) : isRouterLink(item.href) ? (
                  <Link
                    href={item.href}
                    className={mobileClasses}
                    style={mobileStyle}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    href={item.href}
                    className={mobileClasses}
                    style={mobileStyle}
                    onClick={(e) => {
                      setIsMobileMenuOpen(false);
                      item.onClick?.(e);
                    }}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default PillNav;
