// src/modules/applications/drafts/ApplicationDraftActions.jsx
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';

const formatSavedTime = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '';
  }
};

const releaseFocusBeforeModal = (event) => {
  event?.currentTarget?.blur?.();

  if (typeof document !== 'undefined') {
    const active = document.activeElement;
    if (active && typeof active.blur === 'function') {
      active.blur();
    }
  }
};

export default function ApplicationDraftActions({
  draftId,
  saving,
  dirty,
  canSave = true,
  lastSavedAt,
  lastError,
  onSaveDraft,
  onOpenDrafts,
  compact = false
}) {
  const savedLabel = lastSavedAt ? `Saved ${formatSavedTime(lastSavedAt)}` : draftId ? 'Draft saved' : 'Not saved yet';

  return (
    <Box
      sx={{
        p: compact ? 1 : 1.5,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
        bgcolor: 'background.paper'
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', sm: 'center' }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
          {saving ? (
            <CircularProgress size={18} />
          ) : lastError ? (
            <ErrorOutlineOutlinedIcon color="error" fontSize="small" />
          ) : (
            <CloudDoneOutlinedIcon color={draftId ? 'success' : 'disabled'} fontSize="small" />
          )}

          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
              Draft recovery
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {saving ? 'Saving draft…' : savedLabel}
            </Typography>
          </Box>

          {dirty && !saving && canSave && (
            <Chip size="small" color="warning" variant="outlined" label="Unsaved changes" />
          )}
        </Stack>

        <Divider flexItem orientation="vertical" sx={{ display: { xs: 'none', sm: 'block' } }} />

        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Tooltip title="View and continue from existing drafts">
            <span>
              <Button
                type="button"
                size="small"
                variant="outlined"
                startIcon={<HistoryOutlinedIcon />}
                onClick={(event) => {
                  releaseFocusBeforeModal(event);
                  onOpenDrafts?.();
                }}
              >
                Continue Draft
              </Button>
            </span>
          </Tooltip>

          <Tooltip title={canSave ? 'Save progress and continue later' : 'Enter some application information before saving'}>
            <span>
              <Button
                type="button"
                size="small"
                variant="contained"
                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveOutlinedIcon />}
                onClick={(event) => {
                  releaseFocusBeforeModal(event);
                  onSaveDraft?.();
                }}
                disabled={saving || !canSave}
                sx={{ fontWeight: 800 }}
              >
                {draftId ? 'Update Draft' : 'Save Draft'}
              </Button>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      {lastError && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {lastError}
        </Alert>
      )}
    </Box>
  );
}
