import * as React from 'react';
import Link from 'next/link';
import { useDispatch } from "react-redux";
import {
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton,
  OrganizationSwitcher,
} from '@clerk/nextjs';

import { setShowConfigModal, setShowFeedbackModal, incrementFullScreenCounter, showSnackBar } from "../redux/features/appSlice";

function Header({ mode, onToggleTheme }) {
  const dispatch = useDispatch();

  const handleShare = () => {
    const text = 'https://www.pickerwheel.in';
    navigator.clipboard.writeText(text);
    dispatch(showSnackBar({
      open: true,
      severity: 'success',
      title: 'Website copied to clipboard!',
      message: text,
    }));
  };

  return (
    <header className="header">
      <Link href="/" className="logo">
        <span className="logo-icon" aria-hidden="true"></span>
        <span className="logo-text">PickerWheel</span>
      </Link>
      <nav className="header-nav">
        <a
          href="https://www.buymeacoffee.com/picker_wheel"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-btn nav-btn--bmc"
          aria-label="Buy me a coffee"
        >
          <img
            src="https://img.buymeacoffee.com/button-api/?text=Buy me a coffee&emoji=&slug=picker_wheel&button_colour=FFDD00&font_colour=000000&font_family=Inter&outline_colour=000000&coffee_colour=ffffff"
            alt="Buy me a coffee"
          />
        </a>
        <Link href="/blog" className="nav-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          Blog
        </Link>
        <button type="button" className="nav-btn" onClick={() => dispatch(setShowFeedbackModal(true))}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          Feedback
        </button>
        <button type="button" className="nav-btn" onClick={handleShare}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>
          Share
        </button>
        <button type="button" className="nav-btn" onClick={() => dispatch(setShowConfigModal(true))}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          Settings
        </button>
        <button type="button" className="nav-btn" onClick={() => dispatch(incrementFullScreenCounter())}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          Full Screen
        </button>
        <button type="button" className="nav-btn theme-toggle" id="themeToggle" aria-label="Toggle theme" onClick={onToggleTheme}>
          <span className="theme-icon">
            <svg className={`icon-sun${mode === 'dark' ? ' hidden' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            <svg className={`icon-moon${mode === 'dark' ? '' : ' hidden'}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          </span>
        </button>
        <SignedOut>
          <SignInButton>
            <button type="button" className="nav-btn nav-btn--primary">Sign in</button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <UserButton />
          <OrganizationSwitcher />
        </SignedIn>
      </nav>
    </header>
  );
}

export default Header;
