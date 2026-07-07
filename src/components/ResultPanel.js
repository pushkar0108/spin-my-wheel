import * as React from 'react';
import { useDispatch, useSelector } from "react-redux";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { setShowResultModal } from "../redux/features/appSlice";

export default function ResultPanel() {
  const dispatch = useDispatch();
  const { results } = useSelector((state) => state.app);

  return (
    <div id="result-panel">
      <Box sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontSize: '2rem', lineHeight: 1 }}>
          🎉
        </Typography>

        <Typography
          variant="subtitle2"
          component="div"
          sx={{
            mt: 2,
            fontSize: '0.85rem',
            fontWeight: 700,
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            color: '#F1334E',
          }}
        >
          We have a winner!
        </Typography>

        <Box
          sx={{
            display: 'inline-block',
            mt: 3,
            mb: 4,
            px: '32px',
            py: '16px',
            borderRadius: '16px',
            backgroundColor: '#FFE9ED',
          }}
        >
          <Typography
            sx={{ fontSize: '2.5rem', fontWeight: 800, color: '#111111' }}
            component="div"
          >
            {results[0]}
          </Typography>
        </Box>

        <Button
          fullWidth
          variant="contained"
          color="inherit"
          disableElevation
          onClick={() => dispatch(setShowResultModal(false))}
          sx={{
            borderRadius: '999px',
            padding: '14px',
            fontWeight: 700,
            backgroundColor: '#F1334E !important',
            color: '#FFFFFF',
            transition: 'background-color 150ms ease',
            '&:hover': {
              backgroundColor: '#D91F3C !important',
            },
          }}
        >
          Spin Again
        </Button>
      </Box>
    </div>
  );
}
