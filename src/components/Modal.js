import * as React from 'react';
import Modal from '@mui/material/Modal';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CloseIcon from '@mui/icons-material/Close';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  maxHeight: "80vh",
  overflow: 'scroll',
  p: '40px',
  minWidth: '350px',
  borderRadius: '20px',
  boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
};

export default function AppModal({
  isOpen, handleModalClose, children, width, container, showTopAccent = false
}) {
  return (
    <Modal
      container={container}
      open={isOpen}
      onClose={handleModalClose}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
          },
        },
      }}
    >
      <Paper elevation={3} sx={{
        ...style,
        width
      }}>
        {showTopAccent && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '6px',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              background: 'linear-gradient(90deg, #F1334E, #FF6A3D)',
            }}
          />
        )}
        <Tooltip title="Close">
          <IconButton
            onClick={handleModalClose}
            aria-label="close"
            sx={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              backgroundColor: '#F4F4F5 !important',
              color: '#6B7280',
              transition: 'background-color 150ms ease',
              '&:hover': {
                backgroundColor: '#E9E7E4 !important',
              },
            }}>
            <CloseIcon />
          </IconButton>
        </Tooltip>

        {children}
      </Paper>
    </Modal>
  );
}
