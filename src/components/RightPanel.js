import React from "react";
import { useSelector } from "react-redux";

import BasicTabs from '../components/BasicTabs';
import Prompt from '../components/Prompt';

export default function RightPanel({ onCollapse, collapsed }) {
  const { showTable } = useSelector((state) => state.app);

  return (
    showTable &&
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-topbar">
        <button
          type="button"
          className="sidebar-collapse-btn"
          id="sidebarCollapseBtn"
          aria-expanded={collapsed ? 'false' : 'true'}
          onClick={onCollapse}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          Collapse panel
        </button>
      </div>
      <div className="sidebar-intro">
        <h2 className="sidebar-title">Spin the Wheel &amp; <span className="text-accent">Random Picker</span></h2>
        <p className="sidebar-desc">Create your custom wheel for games, raffles, and quick decisions. Free, fair, and random.</p>
      </div>

      <Prompt />
      <BasicTabs />
    </aside>
  );
}
