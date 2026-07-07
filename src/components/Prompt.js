import * as React from 'react';
import { useDispatch, useSelector } from "react-redux";
import { fetchLLMGeneratedConfig } from "../redux/features/appSlice";

export default function Prompt() {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.app);
  const [prompt, setPrompt] = React.useState('');

  const handleSubmit = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || isLoading) return;
    try {
      await dispatch(fetchLLMGeneratedConfig(trimmed)).unwrap();
      setPrompt('');
    } catch (_) {
      // Failure message is surfaced inline via state.app.error; the
      // current wheel items stay untouched.
    }
  };

  return (
    <>
      <div className="ai-prompt">
        <div className="ai-prompt__icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M5 19l1 3 1-3 3-1-3-1-1-3-1 3-3 1 3 1z"/></svg>
        </div>
        <input
          type="text"
          className="ai-input"
          placeholder="Enter your prompt to create AI generated wheel"
          id="user-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
          }}
          disabled={isLoading}
        />
        <button
          type="button"
          className="btn btn--ghost"
          id="createWheelBtn"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? 'Creating…' : 'Create Wheel'}
        </button>
      </div>
      {error && (
        <p className="ai-prompt-error" role="alert">{error}</p>
      )}
    </>
  );
}
