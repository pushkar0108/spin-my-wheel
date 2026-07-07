import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import _ from "lodash";
import update from 'immutability-helper';

import { setSegments } from "../redux/features/appSlice";

const InputComponent = () => {
    const dispatch = useDispatch();
    const { segments } = useSelector((state) => state.app);
    const [input, setInput] = useState("");

    const handleAdd = () => {
        if (input) {
            const updatedSegments = [
                [input, true],
                ...segments
            ];
            dispatch(setSegments(updatedSegments));
            setInput("");
        }
    };

    return (
        <div className="add-row">
            <input
                type="text"
                className="item-input"
                placeholder="Enter Item"
                id="itemInput"
                value={input}
                onChange={(e) => setInput(e.target.value)}
            />
            <button type="button" className="btn btn--accent" id="addBtn" onClick={handleAdd}>Add to List</button>
        </div>
    )
};

export default function SegmentList() {
    const dispatch = useDispatch();
    const { segments } = useSelector((state) => state.app);

    const handleDelete = (index) => {
        const updatedSegments = update(segments, { $splice: [[index, 1]] });
        dispatch(setSegments(updatedSegments));
    };

    const handleVisibility = (index) => {
        const segment = segments[index];
        const [text, visible] = segment;
        const updatedSegments = update(segments, {
            [index]: { $set: [text, !visible] }
        })
        dispatch(setSegments(updatedSegments));
    };

    return (
        <>
            <InputComponent />
            <div className="list-actions">
                <button
                    type="button"
                    className="chip-btn"
                    id="sortBtn"
                    onClick={() => {
                        const updatedSegments = _.sortBy(segments, [0]);
                        dispatch(setSegments(updatedSegments));
                    }}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M7 12h10M10 18h4"/></svg>
                    Sort
                </button>
                <button
                    type="button"
                    className="chip-btn"
                    id="shuffleBtn"
                    onClick={() => {
                        const updatedSegments = _.shuffle(segments);
                        dispatch(setSegments(updatedSegments));
                    }}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>
                    Shuffle
                </button>
            </div>

            {
                segments.length === 0 ? (
                    <div className="results-empty">
                        <div className="results-empty__icon" aria-hidden="true">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>
                        </div>
                        <p>No items yet</p>
                        <span>Add your first item above to start building the wheel.</span>
                    </div>
                ) : (
                    <ul className="item-list" id="itemList">
                        {
                            segments.map((segment, index) => {
                                const [text, visible] = segment;
                                return (
                                    <li key={text + index} className={`item-row${visible ? '' : ' hidden-item'}`}>
                                        <span className="drag-handle" aria-hidden="true">⠿</span>
                                        <span className="item-label">{text}</span>
                                        <div className="item-actions">
                                            <button
                                                type="button"
                                                className={`icon-btn visibility${visible ? '' : ' is-hidden'}`}
                                                title={visible ? 'Hide' : 'Show'}
                                                aria-label="Toggle visibility"
                                                onClick={() => handleVisibility(index)}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                                            </button>
                                            <button
                                                type="button"
                                                className="icon-btn delete"
                                                title="Delete"
                                                aria-label="Delete"
                                                onClick={() => handleDelete(index)}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                                            </button>
                                        </div>
                                    </li>
                                )
                            })
                        }
                    </ul>
                )
            }
        </>
    )
}
