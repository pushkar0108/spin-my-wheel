import * as React from 'react';
import { useSelector } from "react-redux";
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import List from "./List";

export default function BasicTabs() {
  const [value, setValue] = React.useState(0);
  const {
    results, isLoading, segments, aiWheelCounter,
  } = useSelector((state) => state.app);

  // After a successful AI generation, show the Inputs tab so the new list
  // is visible (no-op on mount since Inputs is already the default).
  React.useEffect(() => {
    setValue(0);
  }, [aiWheelCounter]);

  return (
    <>
      <div className="tabs" role="tablist">
        <button
          type="button"
          className={`tab${value === 0 ? ' active' : ''}`}
          role="tab"
          aria-selected={value === 0 ? 'true' : 'false'}
          id="tabInputs"
          onClick={() => setValue(0)}
        >
          Inputs <span className="tab-count" id="inputCount">{isLoading ? 0 : segments.length}</span>
        </button>
        <button
          type="button"
          className={`tab${value === 1 ? ' active' : ''}`}
          role="tab"
          aria-selected={value === 1 ? 'true' : 'false'}
          id="tabResults"
          onClick={() => setValue(1)}
        >
          Results{results.length > 0 && <span className="tab-count">{results.length}</span>}
        </button>
      </div>

      <div className="tab-panel active" id="panelInputs" role="tabpanel" hidden={value !== 0}>
        {
          isLoading ?
          <>
            {
              [1, 2, 3, 4, 5].map(el => {
                return (
                  <Box key={el} sx={{ display: 'flex', padding: 0, mb: 1 }}>
                    <Skeleton animation="wave" variant="circular" width={40} height={40} />
                    <Skeleton animation="wave" variant="text" sx={{marginLeft: "10px"}} width="80%" />
                  </Box>
                )
              })
            }
          </> :
          <List />
        }
      </div>

      <div className="tab-panel active" id="panelResults" role="tabpanel" hidden={value !== 1}>
        {
          !results.length ?
          <div className="results-empty" id="resultsEmpty">
            <div className="results-empty__icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>
            </div>
            <p>No spins yet</p>
            <span>Results will appear here after you spin the wheel.</span>
          </div> :
          <ul className="results-list" id="resultsList">
            {results.map((result, i) => (
              <li key={result + i} className="result-row">
                <span className="result-value">{Array.isArray(result) ? result[0] : result}</span>
              </li>
            ))}
          </ul>
        }
      </div>
    </>
  );
}
