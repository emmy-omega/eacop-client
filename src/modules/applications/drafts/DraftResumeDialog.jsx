// src/modules/applications/drafts/DraftResumeDialog.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import {
  APPLICATION_STEPS,
  extractDraftId,
  getDraftDisplayName,
  getDraftMeta,
  getDraftUpdatedAt,
  normalizeDraftList,
  removeDraftMeta,
  resolveResumeStep
} from './applicationDraftUtils';

const formatDate = (value) => {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString();
  } catch {
    return '—';
  }
};

const purposeLabel = (value) => {
  return String(value || 'Unknown purpose')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/^\w/, (char) => char.toUpperCase());
};

const releaseFocus = () => {
  if (typeof document === 'undefined') return;
  const active = document.activeElement;
  if (active && typeof active.blur === 'function') {
    active.blur();
  }
};

export default function DraftResumeDialog({
  open,
  onClose,
  onResume,
  onDeleted,
  title = 'Continue a saved draft'
}) {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const loadDrafts = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      const response = await ApplicationsApis.getApplicationDrafts(
        { page: 0, size: 50, sort: ['lastUpdatedOn,desc'] },
        signal
      );
      setDrafts(normalizeDraftList(response));
    } catch (err) {
      if (err?.name === 'AbortError' || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
      setError(err?.response?.data?.message || err?.message || 'Could not load drafts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const controller = new AbortController();
    loadDrafts(controller.signal);

    return () => controller.abort();
  }, [loadDrafts, open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return drafts;

    return drafts.filter((draft) => {
      const id = extractDraftId(draft);
      const meta = getDraftMeta(id);
      const body = draft?.data ?? draft;
      const text = [
        id,
        getDraftDisplayName(draft),
        body?.applicationPurpose,
        body?.supplierDetails?.legalName,
        body?.supplierDetails?.tin,
        meta?.currentStepLabel,
        getDraftUpdatedAt(draft)
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    });
  }, [drafts, query]);

  const handleDelete = async (draftId) => {
    if (!draftId) return;

    setDeletingId(draftId);
    setError('');

    try {
      await ApplicationsApis.deleteDraftApplication(draftId);
      removeDraftMeta(draftId);
      setDrafts((prev) => prev.filter((item) => extractDraftId(item) !== draftId));
      onDeleted?.(draftId);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not delete draft.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        releaseFocus();
        onClose?.();
      }}
      maxWidth="md"
      fullWidth
      disableRestoreFocus
      aria-labelledby="draft-resume-title"
    >
      <DialogTitle
        id="draft-resume-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontWeight: 900,
          pb: 1
        }}
      >
        <DescriptionOutlinedIcon color="primary" />
        {title}
        <Box sx={{ flex: 1 }} />
        <Tooltip title="Refresh drafts">
          <span>
            <IconButton onClick={() => loadDrafts()} disabled={loading} size="small">
              <RefreshRoundedIcon />
            </IconButton>
          </span>
        </Tooltip>
        <IconButton onClick={() => { releaseFocus(); onClose?.(); }} size="small" aria-label="Close">
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2 }}>
        <Stack spacing={1.5}>
          <TextField
            size="small"
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by reference, purpose, supplier, TIN, or step…"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              )
            }}
          />

          {error && <Alert severity="error">{error}</Alert>}

          {loading ? (
            <Box sx={{ py: 5, display: 'grid', placeItems: 'center' }}>
              <Stack spacing={1} alignItems="center">
                <CircularProgress size={32} />
                <Typography variant="body2" color="text.secondary">
                  Loading saved drafts…
                </Typography>
              </Stack>
            </Box>
          ) : filtered.length === 0 ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                No drafts found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Saved application drafts will appear here.
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {filtered.map((draft, index) => {
                const draftId = extractDraftId(draft);
                const body = draft?.data ?? draft;
                const meta = getDraftMeta(draftId);
                const resumeStep = resolveResumeStep(draft, meta);
                const stepLabel = APPLICATION_STEPS.find((item) => item.index === resumeStep)?.label || 'Application';
                const updatedAt = getDraftUpdatedAt(draft) || meta?.lastSavedAt;

                return (
                  <React.Fragment key={draftId || index}>
                    <ListItem
                      disablePadding
                      secondaryAction={
                        <Tooltip title="Delete draft">
                          <span>
                            <IconButton
                              edge="end"
                              color="error"
                              disabled={!draftId || deletingId === draftId}
                              onClick={() => handleDelete(draftId)}
                            >
                              {deletingId === draftId ? <CircularProgress size={18} /> : <DeleteOutlineRoundedIcon />}
                            </IconButton>
                          </span>
                        </Tooltip>
                      }
                    >
                      <ListItemButton
                        onClick={() => { releaseFocus(); onResume?.(draft); }}
                        sx={{
                          pr: 7,
                          borderRadius: 2,
                          alignItems: 'flex-start'
                        }}
                      >
                        <ListItemText
                          primary={
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                              <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                                {getDraftDisplayName(draft)}
                              </Typography>
                              <Chip size="small" color="primary" variant="outlined" label={`Resume: ${stepLabel}`} />
                            </Stack>
                          }
                          secondary={
                            <Box sx={{ mt: 0.75 }}>
                              <Typography variant="body2" color="text.secondary">
                                {purposeLabel(body?.applicationPurpose)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Last saved: {formatDate(updatedAt)} {draftId ? `· Draft ID: ${draftId}` : ''}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                    {index < filtered.length - 1 && <Divider sx={{ my: 0.5 }} />}
                  </React.Fragment>
                );
              })}
            </List>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
