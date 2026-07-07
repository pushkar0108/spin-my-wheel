import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { YES_NO_DEFAULT_SEGMENTS } from '../../config/constants';

export const fetchLLMGeneratedConfig = createAsyncThunk(
  'users/fetchByIdStatus',
  async (userPrompt, thunkAPI) => {
    const res = await fetch('/api/generate-wheel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: userPrompt }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return thunkAPI.rejectWithValue(data.error || 'Something went wrong. Please try again.');
    }
    return data; // { items: string[] }
  }
)

const appSlice = createSlice({
  name: "app",
  initialState: {
    segments: YES_NO_DEFAULT_SEGMENTS,
    itemBackgroundColors: null,
    selectedPalette: 0,
    showConfetti: false,
    showConfigModal: false,
    showResultModal: false,
    showFeedbackModal: false,
    showTable: true,
    fullScreenCounter: 0, // We need this to keep calling useEffect
    muteWheel: false,
    results: [],
    spinningSpeed: 300,
    spinningSoundIndex: 1,
    spinningSoundVolume: 0.3,
    winningSoundIndex: 0,
    winningSoundVolume: 0.6,
    isLoading: false,
    error: null,
    aiWheelCounter: 0,
    snackbar: {
      open: false,
      severity: 'error', // error, success
      title: '',
      message: '',
    }
  },
  reducers: {
    setAppLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setSegments: (state, action) => {
      state.segments = action.payload;
    },
    setSelectedPalette: (state, action) => {
      state.selectedPalette = action.payload;
      state.itemBackgroundColors = null; // This is set by LLM only
    },
    setSpinningSpeed: (state, action) => {
      state.spinningSpeed = action.payload;
    },
    setSpinningSoundIndex: (state, action) => {
      state.spinningSoundIndex = action.payload;
    },
    setSpinningSoundVolume: (state, action) => {
      state.spinningSoundVolume = action.payload;
    },
    setWinningSoundIndex: (state, action) => {
      state.winningSoundIndex = action.payload;
    },
    setWinningSoundVolume: (state, action) => {
      state.winningSoundVolume = action.payload;
    },
    setShowConfetti: (state, action) => {
      state.showConfetti = action.payload;
    },
    toggleShowTable: (state, action) => {
      state.showTable = !state.showTable;
    },
    toggleMuteWheel: (state, action) => {
      state.muteWheel = !state.muteWheel;
    },
    setShowConfigModal: (state, action) => {
      state.showConfigModal = action.payload;
    },
    setShowResultModal: (state, action) => {
      state.showResultModal = action.payload;
    },
    setShowFeedbackModal: (state, action) => {
      state.showFeedbackModal = action.payload;
    },
    incrementFullScreenCounter: (state, action) => {
      state.fullScreenCounter += 1;
    },
    addResult: (state, action) => {
      state.results = [action.payload, ...state.results];
      state.showConfetti = true;
      state.showResultModal = true;
    },
    showSnackBar: (state, action) => {
      state.snackbar = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLLMGeneratedConfig.pending, (state) => {
        state.error = null;
        state.isLoading = true;
      })
      .addCase(fetchLLMGeneratedConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        state.itemBackgroundColors = null;
        state.segments = action.payload.items.map(label => [label, true]);
        // Signals BasicTabs to flip back to the Inputs tab so the new list is visible.
        state.aiWheelCounter += 1;
      })
      .addCase(fetchLLMGeneratedConfig.rejected, (state, action) => {
        // Surfaced inline under the ai-prompt row (not the snackbar); the
        // current wheel items are intentionally left untouched.
        state.error = action.payload || "Something went wrong. Please try again later.";
        state.isLoading = false;
      });
  }
});

export const {
  setAppLoading, setSegments, setSelectedPalette, setSpinningSpeed, setSpinningSoundIndex, setSpinningSoundVolume, setWinningSoundIndex, setWinningSoundVolume, setShowConfetti, setShowConfigModal, setShowResultModal, setShowFeedbackModal, incrementFullScreenCounter, toggleShowTable, toggleMuteWheel, addResult, showSnackBar
} = appSlice.actions;
export default appSlice.reducer;