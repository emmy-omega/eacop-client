// src/modules/applications/application-stepper-components/SupplierImporterStep.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertTitle,
  alpha,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputLabel,
  Link,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Slide,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  FormControl, Autocomplete
} from "@mui/material";
import {
  AssignmentTurnedIn as AssignmentTurnedInIcon,
  Autorenew as AutorenewIcon,
  Business as BusinessIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  Close as CloseIcon,
  Dialpad as DialpadIcon,
  EditNote as EditNoteIcon,
  InfoOutlined as InfoOutlinedIcon,
  PhoneAndroid as PhoneAndroidIcon,
  ReportGmailerrorred as ReportGmailerrorredIcon,
  Star as StarIcon,
  Search as SearchIcon,
  ContentPasteRounded as ContentPasteRoundedIcon,
  Public as PublicIcon,
  ShieldOutlined as ShieldOutlinedIcon,
  CloseRounded as CloseRoundedIcon
} from "@mui/icons-material";
import { ALL_COUNTRIES } from "../application-stepper-components/countries";
import useAuth from "hooks/useAuth";
import TinValidateApi from "../apis/TinValidationApi";
import ApplicationsApis from "../apis/ApplicationsApis";

const tinRegex = /^\d{10}$/;
const numberOnly = /^\d*$/;

// Purposes that require an existing EACOP reference first
const PURPOSES_REQUIRE_REFERENCE = new Set([
  "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL",
  "LOCAL_SUPPLY_PAYMENT_AMENDMENT"
]);

const NON_RESIDENT_PROXY_TIN = "1019027017"; // as requested
const ALLOWED_REFERENCE_STATUSES = new Set([
  "NOT_RECOMMENDED",
  "CONTRACTOR_REJECTED",
  "REJECTED"
]);

// --- best-effort extraction of login TIN from user/session ---
const resolveLoginTin = (u) => {
  if (!u) return "";
  const candidates = [
    u.tin,
    u.TIN,
    u.taxpayerTin,
    u.taxpayerTIN,
    u.username,
    u.userName,
    u.preferred_username,
    u.unique_name,
    Array.isArray(u?.attributes?.tin) ? u.attributes.tin[0] : u?.attributes?.tin
  ]
    .filter(Boolean)
    .map(String)
    .map((s) => s.trim());

  for (const c of candidates) {
    if (tinRegex.test(c)) return c;
  }
  return "";
};

export default function SupplierImporterStep({ formData, setFormData, onNext, onBack }) {
  const { user } = useAuth();
  const theme = useTheme();
  const downSm = useMediaQuery(theme.breakpoints.down("sm"));
  const TOP_COUNTRIES = ["Uganda", "Tanzania", "Kenya"];

  // Build pinned+sorted country list once per mount
  const COUNTRY_OPTIONS = useMemo(() => {
    const s = new Set(ALL_COUNTRIES);
    TOP_COUNTRIES.forEach((c) => s.delete(c));
    const others = Array.from(s).sort((a, b) => a.localeCompare(b));
    return [...TOP_COUNTRIES, ...others];
  }, []);

  const roles = (user?.roles || []).map((r) => (typeof r === "string" ? r : r?.name || r?.label || ""));
  const hasApproverRole = useMemo(() => {
    const lower = roles.map((r) => String(r).toLowerCase());
    return (
      lower.includes("eacop_approver") ||
      lower.includes("admin") ||
      roles.includes("EACOP ADMINISTRATOR")
    );
  }, [roles]);

  const loginTin = useMemo(() => resolveLoginTin(user), [user]);

  const { supplierDetails } = formData;
  const requiresRef = PURPOSES_REQUIRE_REFERENCE.has(formData.applicationPurpose);

  // Pre-fill basic user info once
  useEffect(() => {
    if (!user) return;
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    setFormData((prev) => ({
      ...prev,
      supplierDetails: {
        ...prev.supplierDetails,
        legalName: prev.supplierDetails.legalName || name,
        tradingName: prev.supplierDetails.tradingName || name,
        emailAddress: prev.supplierDetails.emailAddress || user.email
      }
    }));
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Reference lookup states ----------
  const [refNo, setRefNo] = useState(
    formData?.transactionDetails?.originalCertificateNumber || ""
  );
  const [refLoading, setRefLoading] = useState(false);
  const [refValidated, setRefValidated] = useState(false);
const [autoRefAttempted, setAutoRefAttempted] = useState(false);
  const [refMsg, setRefMsg] = useState("");

  // ---------- TIN validation states ----------
  const [tinLoading, setTinLoading] = useState(false);
  const [tinValidated, setTinValidated] = useState(false);
  const [tinMsg, setTinMsg] = useState("");
  const [autoTinAttempted, setAutoTinAttempted] = useState(false);

  // ---------- Approver Proxy Mode ----------
  const [proxyActive, setProxyActive] = useState(false);
  const [proxyConfirmOpen, setProxyConfirmOpen] = useState(false);
  const [proxyLoading, setProxyLoading] = useState(false);

  // Other dialogs/banners
  const [openInfo, setOpenInfo] = useState(false);
  const [openInvalid, setOpenInvalid] = useState(false);
  const [invalidList, setInvalidList] = useState([]);
  const [showBrnAlert, setShowBrnAlert] = useState(true);

  const isCompany = supplierDetails.taxpayerType === "NOIN";
  const isIndividual = supplierDetails.taxpayerType === "INDI";

  const isLevel = !!supplierDetails.applicantLevel;
  const isTin = tinRegex.test(supplierDetails.tin || "");
  const isBrn = isCompany ? !!supplierDetails.brn : true;
 const contactVal = String(supplierDetails.mobileNumber ?? "").trim();
const contactIsNumeric = numberOnly.test(contactVal);
const isContact = contactVal.length > 0 && contactIsNumeric;

const workLocationVal = String(supplierDetails.workLocation ?? "").trim();
const isWorkLocation = workLocationVal.length > 0;
  // form validity
  const isFormValid =
    isLevel &&
    isTin &&
    tinValidated &&
    isBrn &&
    isContact &&
    isWorkLocation &&
    (!requiresRef || refValidated);

  // ---------- Prefill mapping from reference result ----------
  const prefillFromReferenceData = (data, referenceTyped) => {
    const safeAttachments =
      Array.isArray(data.attachments) && data.attachments.length ? data.attachments : [];

    setFormData((prev) => ({
      ...prev,
      applicationPurpose: prev.applicationPurpose, // keep current purpose
      supplierDetails: {
        ...prev.supplierDetails,
        ...(data.supplierDetails || {}),
        brnLocked:
          (data?.supplierDetails?.taxpayerType === "NOIN" && true) ||
          prev?.supplierDetails?.brnLocked ||
          false
      },
      clientDetails: {
        ...prev.clientDetails,
        ...(data.clientDetails || {})
      },
      contractDetails: {
        ...prev.contractDetails,
        ...(data.contractDetails || {})
      },
      transactionDetails: {
        ...prev.transactionDetails,
        ...(data.transactionDetails || {}),
        originalCertificateNumber:
          referenceTyped || data?.transactionDetails?.originalCertificateNumber || ""
      },
      attachments: safeAttachments // if empty becomes []
    }));
  };

  // ---------- Reference validation (using real API) ----------
  // ---------- Reference validation (using real API) ----------
const handleValidateReference = async () => {
  const val = refNo?.trim();
  if (!val) {
    setRefMsg("Enter an EACOP Reference Number first");
    setRefValidated(false);
    return;
  }

  setRefLoading(true);
  setRefMsg("");

  try {
    const result = await ApplicationsApis.fetchApplicationByReference(val);

    if (!result) {
      // 404 case handled inside API as null
      setRefValidated(false);
      setRefMsg(
        "We couldn’t find any EACOP application with this reference under your account. " +
          "Make sure you’re signed in with the same account that created it."
      );
      return;
    }

    // ---- NEW: status-based validation ----
    const rawStatus = result.status ?? result.applicationStatus ?? result.currentStatus;
    const refStatus = rawStatus ? String(rawStatus).trim().toUpperCase() : "";

    const humanReadableStatus = refStatus
      ? refStatus
          .toLowerCase()
          .replace(/_/g, " ")
          .replace(/^\w/, (c) => c.toUpperCase())
      : "";

    const isAllowedStatus =
      !refStatus || ALLOWED_REFERENCE_STATUSES.has(refStatus);

    if (refStatus && !isAllowedStatus) {
      // Do NOT allow prefill/amend for statuses outside allowed list
      setRefValidated(false);

      setRefMsg(
        `This application is currently in status "${humanReadableStatus}" and cannot be amended. ` +
          `Only applications with status "Not recommended", "Contractor rejected" or "Rejected" can be used for amendment or renewal.`
      );
      return;
    }

    // If we reach here, either status is allowed or backend didn’t send a status.
    prefillFromReferenceData(result, val);
    setRefValidated(true);

    const supplierName =
      result?.supplierDetails?.legalName ||
      result?.supplierDetails?.tradingName ||
      "Reference valid";

    setRefMsg(
      refStatus && isAllowedStatus
        ? `Reference valid – ${supplierName} (status: ${humanReadableStatus})`
        : `Reference valid – ${supplierName}`
    );
  } catch (e) {
    // Handle common auth/permission/network scenarios cleanly
    const status = e?.response?.status;
    if (status === 401) {
      setRefValidated(false);
      setRefMsg("You must be signed in to search references.");
    } else if (status === 403) {
      setRefValidated(false);
      setRefMsg(
        "You are not authorized to view this reference. You can only search applications created by your account."
      );
    } else if (status === 404) {
      setRefValidated(false);
      setRefMsg(
        "Reference not found for your account. Verify the number or use the account that created it."
      );
    } else {
      setRefValidated(false);
      setRefMsg("Lookup failed. Please check the reference and try again.");
    }
  } finally {
    setRefLoading(false);
  }
};
useEffect(() => {
  if (!requiresRef) return;
  const val = (refNo || "").trim();
  if (!val) return;
  if (autoRefAttempted) return;

  setAutoRefAttempted(true);
  handleValidateReference();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [requiresRef, refNo, autoRefAttempted]);

  // ---------- TIN validation ----------
  const handleValidateTin = async (forcedTin) => {
    const tinToUse = forcedTin ?? supplierDetails.tin;
    if (!tinToUse) {
      setTinMsg("Enter TIN first");
      return;
    }
    if (!tinRegex.test(tinToUse)) {
      setTinMsg("TIN must be exactly 10 digits");
      return;
    }

    setTinLoading(true);
    try {
      const r = await TinValidateApi.getTinDetails(tinToUse);

      setFormData((prev) => {
        
        const upd = {
  ...prev.supplierDetails,
  taxpayerType: r.taxpayerType,
  tin: r.tin,
  legalName: r.taxpayerName ?? prev.supplierDetails.legalName,
  tradingName: r.taxpayerName ?? prev.supplierDetails.tradingName,
  emailAddress: r.taxpayerEmail ?? prev.supplierDetails.emailAddress,
  // ✅ canonical field for payload
  mobileNumber: r.mobileNumber ?? prev.supplierDetails.mobileNumber,
  // ✅ keep old field in sync for any other code still using it
  contactPersonNumber: r.mobileNumber ?? prev.supplierDetails.contactPersonNumber,
  registrationStatus: r.registrationStatus
};


        if (r.taxpayerType === "NOIN") {
          upd.brn = r.brn ?? "";
          upd.brnLocked = true;
        } else if (r.taxpayerType === "INDI") {
          upd.brn = r.nin ?? "";
          upd.individualIdNumber = r.nin ?? "";
          upd.brnLocked = false;
        }

        // If we’re in proxy path, force L1 as requested
        const nextApplicantLevel =
          forcedTin === NON_RESIDENT_PROXY_TIN ? "L1" : prev.supplierDetails.applicantLevel;

        return {
          ...prev,
          supplierDetails: { ...upd, applicantLevel: nextApplicantLevel }
        };
      });

      setTinValidated(true);
      setTinMsg(`TIN valid – ${r.taxpayerName}`);
    } catch (err) {
      setTinValidated(false);
      setTinMsg(err.message || "Validation failed");
    }
    setTinLoading(false);
  };

  // Auto-use LOGIN TIN: set it and validate immediately (unless proxy is active)
  useEffect(() => {
    if (proxyActive) return; // proxy overrides
    if (!loginTin) return;   // no TIN in session, fall back to manual
    if (autoTinAttempted) return; // only once per mount/session change

    // inject login tin into form (read-only view) and validate it
    setFormData((prev) => ({
      ...prev,
      supplierDetails: {
        ...prev.supplierDetails,
        tin: loginTin
      }
    }));
    setAutoTinAttempted(true);
    // fire-and-forget; user sees spinner/message
    handleValidateTin(loginTin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginTin, proxyActive]);

  // ---------- Approver Proxy flow ----------
  const activateProxy = async () => {
    try {
      setProxyLoading(true);
      // set TIN field locally before calling validator (so onChange logic stays consistent)
      setFormData((prev) => ({
        ...prev,
        supplierDetails: { ...prev.supplierDetails, tin: NON_RESIDENT_PROXY_TIN }
      }));
      await handleValidateTin(NON_RESIDENT_PROXY_TIN);
      setProxyActive(true);
    } catch {
      /* handled in validator */
    } finally {
      setProxyLoading(false);
      setProxyConfirmOpen(false);
    }
  };

  const exitProxy = () => {
    setProxyActive(false);
    // revert to login TIN if available, and re-validate
    if (loginTin) {
      setFormData((prev) => ({
        ...prev,
        supplierDetails: { ...prev.supplierDetails, tin: loginTin }
      }));
      handleValidateTin(loginTin);
    } else {
      // No login TIN; clear out to allow manual entry
      setFormData((prev) => ({
        ...prev,
        supplierDetails: { ...prev.supplierDetails, tin: "", taxpayerType: undefined }
      }));
      setTinValidated(false);
      setTinMsg("");
    }
  };

  const handleNextClick = () => {
    if (isFormValid) return onNext();

    const errs = [];
    if (!isLevel) errs.push("Contractor Level is required");
    if (!isTin) errs.push("TIN must be exactly 10 digits");
    if (!tinValidated) errs.push("TIN must be validated");
    if (!isBrn && isCompany) errs.push("Business Reg. No. is required");
    if (!contactVal) errs.push("Contact Person Number is required");
else if (!contactIsNumeric) errs.push("Contact Person Number must be numeric");
if (!workLocationVal) errs.push("Work Location is required");
    if (requiresRef && !refValidated) errs.push("Valid EACOP Reference is required for this purpose");

    setInvalidList(errs);
    setOpenInvalid(true);
  };

  const usingLoginTin = !!loginTin && !proxyActive;

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, flexWrap: "wrap" }}>
        <BusinessIcon sx={{ color: "primary.main", mr: 0.5 }} />
        <Typography variant="h6" sx={{ fontWeight: "bold", color: "primary.main" }}>
          Step&nbsp;2 :&nbsp;Supplier&nbsp;Details
        </Typography>
        <Typography
          component="span"
          variant="subtitle1"
          sx={{
            ml: 0.5,
            fontWeight: 600,
            px: 1.5,
            py: 0.7,
            bgcolor: "grey.50",
            color: "text.primary",
            borderRadius: 1,
            boxShadow: "0 2px 6px 0 #1976d218",
            letterSpacing: 0.3,
            fontSize: 15
          }}
        >
          {supplierDetails.legalName || "—"}
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        {hasApproverRole && (
          <Tooltip title="Apply on behalf of a Non-Resident supplier (approver-only)">
            <span>
              <Button
                size="small"
                variant="contained"
                color="secondary"
                startIcon={<PublicIcon />}
                onClick={() => setProxyConfirmOpen(true)}
                disabled={proxyLoading}
                sx={{
                  fontWeight: 700,
                  borderRadius: 2,
                  boxShadow: "0 4px 14px rgba(156,39,176,0.18)"
                }}
              >
                Non-Resident Proxy
              </Button>
            </span>
          </Tooltip>
        )}
        <Tooltip title="Step Instructions">
          <Button
            size="small"
            variant="outlined"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => setOpenInfo(true)}
            sx={{ fontWeight: 500, letterSpacing: 0.2 }}
          >
            Info
          </Button>
        </Tooltip>
      </Box>

      {/* Proxy active banner */}
      {proxyActive && (
        <Alert
          severity="info"
          sx={{
            mb: 2,
            borderRadius: 2,
            border: `1px dashed ${alpha(theme.palette.info.main, 0.35)}`,
            background: alpha(theme.palette.info.main, 0.06)
          }}
          icon={<ShieldOutlinedIcon />}
          action={
            <Tooltip title="Exit proxy mode">
              <IconButton size="small" onClick={exitProxy} aria-label="exit-proxy">
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          }
        >
          <AlertTitle sx={{ fontWeight: 800, mb: 0.5 }}>Non-Resident Proxy Active</AlertTitle>
          Using centralized TIN <b>{NON_RESIDENT_PROXY_TIN}</b>; Contractor Level has been set to <b>L1</b>. You can
          edit the fields as needed before proceeding.
        </Alert>
      )}

      {/* Reference input (for Amendment/Renewal) */}
      {requiresRef && (
        <Box
          sx={{
            mb: 2,
            p: 2,
            borderRadius: 2,
            border: `1px dashed ${alpha(theme.palette.primary.main, 0.35)}`,
            bgcolor: alpha(theme.palette.primary.main, 0.05)
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "primary.main", mb: 1 }}>
            Provide your existing EACOP Reference Number
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={8} md={6}>
              <TextField
                size="small"
                fullWidth
                label="EACOP Reference Number"
                placeholder="e.g., EACOPDT250812123"
                value={refNo}
               onChange={(e) => {
  setRefNo(e.target.value.trim());
  setRefValidated(false);
  setRefMsg("");
  setAutoRefAttempted(false);
}}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                }}
              />
            </Grid>
            <Grid item xs="auto">
              <Button
                variant="outlined"
                sx={{ height: "40px", ml: 0.5 }}
                onClick={async () => {
                  try {
                    const text = await navigator.clipboard.readText();
                    if (text) setRefNo(text.trim());
                  } catch {
                    /* ignore */
                  }
                }}
                startIcon={<ContentPasteRoundedIcon />}
              >
                Paste
              </Button>
            </Grid>
            <Grid item xs="auto">
              <Button
                variant="contained"
                sx={{ height: "40px" }}
                onClick={handleValidateReference}
                disabled={refLoading || !refNo}
                startIcon={
                  refLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />
                }
              >
                {refLoading ? "Validating…" : "Validate"}
              </Button>
            </Grid>
          </Grid>
          {refMsg && (
            <Typography
              variant="caption"
              sx={{ display: "block", mt: 0.75, color: refValidated ? "success.main" : "error.main" }}
            >
              {refMsg}
            </Typography>
          )}
        </Box>
      )}

      {showBrnAlert && (
        <Alert
          severity="error"
          variant="outlined"
          icon={<InfoOutlinedIcon />}
          sx={{ mb: 2 }}
          action={
            <IconButton size="small" onClick={() => setShowBrnAlert(false)} aria-label="close">
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
        >
          <AlertTitle sx={{ fontWeight: 700 }}>Business Registration Number required</AlertTitle>
          Under the <i>Tax Procedures Code (Amendment) Act&nbsp;2025</i>, every supplier must provide a valid{" "}
          <b>BRN</b>. If you don’t have one,&nbsp;
          <Link href="https://obrs.ursb.go.ug/login" target="_blank" rel="noopener" underline="hover">
            click&nbsp;here&nbsp;to register
          </Link>
          .
        </Alert>
      )}

      <Box
        sx={{
          height: 2,
          width: "100%",
          background: "linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)",
          mb: 2
        }}
      />

      {/* ===== Form fields ===== */}
      <Grid container spacing={1.5}>
        {/* Level */}
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth size="small" required error={!isLevel}>
            <InputLabel id="lvl">Contractor Level *</InputLabel>
            <Select
              labelId="lvl"
              label="Contractor Level *"
              value={supplierDetails.applicantLevel || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  supplierDetails: {
                    ...supplierDetails,
                    applicantLevel: e.target.value
                  }
                })
              }
            >
              <MenuItem value="L1">Level&nbsp;1 Contractor</MenuItem>
              <MenuItem value="L2">Level&nbsp;2 Contractor</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* TIN (auto from login if available) */}
        <Grid item xs={12} sm={6}>
          {usingLoginTin ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TextField
                id="tin-login"
                size="small"
                fullWidth
                label="TIN (from login)"
                value={loginTin}
                disabled
              />
              <Button
                variant="outlined"
                onClick={() => handleValidateTin(loginTin)}
                disabled={tinLoading}
                startIcon={
                  tinLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />
                }
                sx={{ fontWeight: 600, minWidth: 120, ml: 1, boxShadow: "0 2px 8px 0 #1976d22a" }}
              >
                {tinLoading ? "Validating…" : tinValidated ? "Retry" : "Validate"}
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TextField
                id="tin"
                size="small"
                fullWidth
                label="TIN *"
                value={supplierDetails.tin || ""}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    supplierDetails: {
                      ...supplierDetails,
                      tin: e.target.value,
                      taxpayerType: undefined
                    }
                  });
                  setTinValidated(false);
                  setTinMsg("");
                }}
                inputProps={{ maxLength: 10 }}
                error={supplierDetails.tin && !tinRegex.test(supplierDetails.tin)}
                helperText={supplierDetails.tin && !tinRegex.test(supplierDetails.tin) ? "10 digits" : " "}
              />
              <Button
                variant="outlined"
                onClick={() => handleValidateTin()}
                disabled={tinLoading}
                startIcon={
                  tinLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />
                }
                sx={{ fontWeight: 600, minWidth: 120, ml: 1, boxShadow: "0 2px 8px 0 #1976d22a" }}
              >
                {tinLoading ? "Validating…" : "Validate"}
              </Button>
            </Box>
          )}
          {tinMsg && (
            <Typography
              variant="caption"
              sx={{ color: tinValidated ? "success.main" : "error.main", fontWeight: 500 }}
            >
              {tinMsg}
            </Typography>
          )}
          {!loginTin && !proxyActive && (
            <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "text.secondary" }}>
              No TIN found in session; please enter and validate manually.
            </Typography>
          )}
        </Grid>

        {/* TIN result summary */}
        {tinValidated && (
          <Grid item xs={12}>
            <Box
              sx={{
                border: "1px solid",
                borderColor: "grey.300",
                borderRadius: 2,
                p: 2,
                bgcolor: (t) => alpha(t.palette.info.light, 0.1),
                boxShadow: 1,
                mb: 2
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1, color: "primary.main" }}>
                Supplier TIN Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <InfoField label="Legal Name" value={supplierDetails.legalName} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <InfoField label="Trading Name" value={supplierDetails.tradingName} />
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <InfoField label="Email Address" value={supplierDetails.emailAddress} />
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
  <InfoField
    label="Contact Number"
    value={supplierDetails.mobileNumber || supplierDetails.contactPersonNumber}
  />
</Grid>

               <Grid item xs={12} sm={6} md={2}>
  <InfoField
    label={supplierDetails.taxpayerType === "INDI" ? "NIN" : "BRN"}
    value={
      supplierDetails.taxpayerType === "INDI"
        ? supplierDetails.nin
        : supplierDetails.brn
    }
  />
</Grid>
              </Grid>
            </Box>
          </Grid>
        )}

       

                <Grid item xs={12} sm={6}>
          <Autocomplete
            size="small"
            fullWidth
            options={COUNTRY_OPTIONS}
            value={supplierDetails.countryOfIncorporation || null}
            // When user clicks an option from the dropdown
            onChange={(_, val) =>
              setFormData((prev) => ({
                ...prev,
                supplierDetails: {
                  ...prev.supplierDetails,
                  countryOfIncorporation: val || ""
                }
              }))
            }
            // ✅ NEW: when user types/searches a value that exists in ALL_COUNTRIES,
            // push it to the payload as well (not only on dropdown select)
            onInputChange={(_, newInputValue) => {
              const typed = (newInputValue || "").trim();
              if (!typed) {
                // Clear when user deletes everything
                setFormData((prev) => ({
                  ...prev,
                  supplierDetails: {
                    ...prev.supplierDetails,
                    countryOfIncorporation: ""
                  }
                }));
                return;
              }

              // Only commit if the typed value matches a known country
              const match = ALL_COUNTRIES.find(
                (c) => c.toLowerCase() === typed.toLowerCase()
              );
              if (match) {
                setFormData((prev) => ({
                  ...prev,
                  supplierDetails: {
                    ...prev.supplierDetails,
                    countryOfIncorporation: match
                  }
                }));
              }
            }}
            getOptionLabel={(opt) => opt || ""}
            isOptionEqualToValue={(opt, val) => opt === val}
            groupBy={(opt) => (TOP_COUNTRIES.includes(opt) ? "Top Countries" : "All Countries")}
            // Only show matches for non-top countries when user typed >=2 chars
            filterOptions={(options, state) => {
              const q = (state.inputValue || "").trim().toLowerCase();
              const top = options.filter((o) => TOP_COUNTRIES.includes(o));
              if (q.length < 2) return top; // pin-only until user types 2+ chars
              const rest = options.filter((o) => !TOP_COUNTRIES.includes(o));
              return [
                ...top,
                ...rest.filter((o) => o.toLowerCase().includes(q))
              ];
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Country of Incorporation"
                placeholder="Type to search other country options…"
              />
            )}
          />
        </Grid>


       <Grid item xs={12} sm={6}>
 <Grid item xs={12} sm={6}>
  <TextField
    size="small"
    label="Contact Person Number"
    required
    fullWidth
    value={supplierDetails.mobileNumber || ""}
    onChange={(e) =>
      setFormData({
        ...formData,
        supplierDetails: {
          ...supplierDetails,
          // ✅ payload field
          mobileNumber: e.target.value,
          // ✅ keep legacy field in sync
          contactPersonNumber: e.target.value
        }
      })
    }
    error={
      (!contactVal && openInvalid) ||
      (!!contactVal && !contactIsNumeric)
    }
    helperText={
      (!contactVal && openInvalid)
        ? "Required"
        : (!!contactVal && !contactIsNumeric)
          ? "Numeric only"
          : " "
    }
    InputLabelProps={{
      sx: {
        fontWeight: 700,

        "& .MuiFormLabel-asterisk": {
          color: "error.main",
          fontWeight: 900,
          fontSize: !contactVal ? "1.8em" : "1.35em",
          lineHeight: 1,
          marginLeft: "6px",
          transform: !contactVal ? "translateY(-1px) scale(1.05)" : "translateY(-1px)",
          textShadow: !contactVal
            ? "0 0 6px rgba(211,47,47,0.65), 0 0 14px rgba(211,47,47,0.35)"
            : "0 0 4px rgba(211,47,47,0.35)",
          filter: !contactVal ? "drop-shadow(0 0 6px rgba(211,47,47,0.35))" : "none",
          animation: !contactVal ? "reqPulse 1.15s ease-in-out infinite" : "none"
        },

        "@keyframes reqPulse": {
          "0%": { transform: "translateY(-1px) scale(1.00)", opacity: 0.85 },
          "50%": { transform: "translateY(-1px) scale(1.18)", opacity: 1 },
          "100%": { transform: "translateY(-1px) scale(1.00)", opacity: 0.85 }
        }
      }
    }}
  />
</Grid>
</Grid>


<Grid item xs={12} sm={6}>
  <TextField
    size="small"
    label="Work Location"
    required
    fullWidth
    value={supplierDetails.workLocation || ""}
    onChange={(e) =>
      setFormData({
        ...formData,
        supplierDetails: {
          ...supplierDetails,
          workLocation: e.target.value
        }
      })
    }
    error={!workLocationVal && openInvalid}
    helperText={!workLocationVal && openInvalid ? "Required" : " "}
    InputLabelProps={{
      sx: {
        // Keep the label itself slightly stronger
        fontWeight: 700,

        // Style the required asterisk
        "& .MuiFormLabel-asterisk": {
          color: "error.main",
          fontWeight: 900,
          fontSize: !workLocationVal ? "1.8em" : "1.35em",
          lineHeight: 1,
          marginLeft: "6px",
          transform: !workLocationVal ? "translateY(-1px) scale(1.05)" : "translateY(-1px)",
          textShadow: !workLocationVal
            ? "0 0 6px rgba(211,47,47,0.65), 0 0 14px rgba(211,47,47,0.35)"
            : "0 0 4px rgba(211,47,47,0.35)",
          filter: !workLocationVal ? "drop-shadow(0 0 6px rgba(211,47,47,0.35))" : "none",
          animation: !workLocationVal ? "reqPulse 1.15s ease-in-out infinite" : "none"
        },

        // Keyframes inside sx
        "@keyframes reqPulse": {
          "0%": { transform: "translateY(-1px) scale(1.00)", opacity: 0.85 },
          "50%": { transform: "translateY(-1px) scale(1.18)", opacity: 1 },
          "100%": { transform: "translateY(-1px) scale(1.00)", opacity: 0.85 }
        }
      }
    }}
  />
</Grid>
      </Grid>

      {/* Actions */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}>
        <Button variant="outlined" onClick={onBack}>
          Back
        </Button>
        <Button variant="contained" disabled={!isFormValid} onClick={handleNextClick}>
          Next
        </Button>
      </Box>

      <Divider
        sx={{
          my: 2,
          height: 3,
          background: "linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)"
        }}
      />

      <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />

      {/* Invalid dialog */}
      <Dialog
        open={openInvalid}
        onClose={() => setOpenInvalid(false)}
        TransitionComponent={Slide}
        TransitionProps={{ direction: "up" }}
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: "0 8px 32px 0 #d32f2f33",
            minWidth: 340,
            background: "rgba(255,250,250,0.99)"
          }
        }}
      >
        <Box
          sx={{
            pt: 3,
            pb: 1.5,
            px: 4,
            bgcolor: "error.main",
            display: "flex",
            alignItems: "center",
            borderTopLeftRadius: 4,
            borderTopRightRadius: 4,
            color: "#fff"
          }}
        >
          <ReportGmailerrorredIcon sx={{ mr: 1, fontSize: 32 }} />
          <DialogTitle
            sx={{
              p: 0,
              color: "inherit",
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: 0.4,
              bgcolor: "transparent"
            }}
          >
            Cannot Continue
          </DialogTitle>
        </Box>

        <DialogContent dividers sx={{ px: 3, py: 2.5, background: "rgba(253,232,232,0.13)" }}>
          <List dense>
            {invalidList.map((t, i) => (
              <ListItem key={i}>
                <ListItemIcon sx={{ minWidth: 28 }}>
                  <EditNoteIcon color="error" />
                </ListItemIcon>
                <ListItemText primary={t} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions sx={{ py: 2, px: 3 }}>
          <Button
            variant="contained"
            onClick={() => setOpenInvalid(false)}
            sx={{ borderRadius: 2, fontWeight: 600, minWidth: 110, boxShadow: "0 2px 8px #d32f2f18" }}
            color="error"
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>

      {/* Proxy confirm dialog */}
      <Dialog
        open={proxyConfirmOpen}
        onClose={() => setProxyConfirmOpen(false)}
        TransitionComponent={Slide}
        TransitionProps={{ direction: "down" }}
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: "hidden",
            boxShadow: "0 10px 36px 0 rgba(33, 44, 135, 0.16)"
          }
        }}
      >
        <Box
          sx={{
            background: "linear-gradient(92deg, #7b1fa2 0%, #ab47bc 100%)",
            px: 2,
            py: 1.25,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 1
          }}
        >
          <PublicIcon />
          <DialogTitle sx={{ p: 0, color: "inherit", fontWeight: 800, fontSize: 18 }}>
            Apply on behalf of Non-Resident Supplier
          </DialogTitle>
        </Box>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            This will auto-validate TIN <b>{NON_RESIDENT_PROXY_TIN}</b> and set the Contractor Level to{" "}
            <b>L1</b>. You can still edit all fields afterwards.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="text" onClick={() => setProxyConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={activateProxy}
            disabled={proxyLoading}
            startIcon={proxyLoading ? <CircularProgress size={18} color="inherit" /> : <PublicIcon />}
          >
            {proxyLoading ? "Applying…" : "Apply"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function InfoField({ label, value }) {
  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: "grey.300",
        borderRadius: 1,
        backgroundColor: "white",
        p: 1.5,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        boxShadow: "0px 1px 3px rgba(0,0,0,0.05)"
      }}
    >
      <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
        {value || "—"}
      </Typography>
    </Box>
  );
}

function InfoDialog({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      TransitionComponent={Slide}
      TransitionProps={{ direction: "up" }}
      PaperProps={{
        sx: {
          width: { xs: "94vw", sm: 520 },
          borderRadius: 4,
          borderTop: "8px solid",
          borderColor: "primary.main",
          boxShadow: "0 8px 32px 0 #1976d220",
          px: { xs: 2, sm: 4 },
          py: 2.5,
          background: "rgba(255,255,255,0.97)"
        }
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", mb: 1.5 }}>
        <InfoOutlinedIcon color="primary" sx={{ mr: 1, fontSize: 30 }} />
        <DialogTitle
          sx={{
            p: 0,
            fontWeight: 800,
            fontSize: { xs: 18, sm: 22 },
            letterSpacing: 0.2,
            flexGrow: 1,
            color: "primary.main"
          }}
        >
          Supplier Details Guide
        </DialogTitle>
      </Box>

      <Box
        sx={{
          height: 3,
          width: "100%",
          background: "linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)",
          mb: 2,
          borderRadius: 3,
          boxShadow: "0 1px 7px #2196f33c"
        }}
      />

      <DialogContent dividers sx={{ pb: 2.5, background: "rgba(250,251,252,0.07)" }}>
        <Box component="ul" sx={{ pl: 0, m: 0, listStyle: "none" }}>
          <Box component="li" sx={{ display: "flex", alignItems: "flex-start", mb: 1.5 }}>
            <AssignmentTurnedInIcon color="primary" sx={{ mt: "3px", mr: 1 }} />
            <Typography variant="body2">
              <b>Contractor Level:</b> Select <em>L1</em> or <em>L2</em> before filling anything else.
            </Typography>
          </Box>
          <Box component="li" sx={{ display: "flex", alignItems: "flex-start", mb: 1.5 }}>
            <CheckCircleOutlineIcon color="success" sx={{ mt: "3px", mr: 1 }} />
            <Typography variant="body2">
              <b>TIN validation:</b> We auto-use your login TIN. You can re-validate anytime, and EACOP approvers on behalf of Non-Resident Suppliers  can switch
              to Non-Resident Proxy when needed.
            </Typography>
          </Box>
          <Box component="li" sx={{ display: "flex", alignItems: "flex-start", mb: 1.5 }}>
            <DialpadIcon color="action" sx={{ mt: "3px", mr: 1 }} />
            <Typography variant="body2">
              <b>Business Registration No. (mandatory):</b> BRN is a Must have as required by the 2025 URA Tax update.
            </Typography>
          </Box>
          <Box component="li" sx={{ display: "flex", alignItems: "flex-start", mb: 1 }}>
            <PhoneAndroidIcon color="info" sx={{ mt: "3px", mr: 1 }} />
            <Typography variant="body2">
              Contact numbers should be digits only and <b>mandatory</b>; include country code if applicable.
            </Typography>
          </Box>
          <Box component="li" sx={{ display: "flex", alignItems: "flex-start", mb: 1 }}>
            <StarIcon sx={{ color: "#ff0000 ", mt: "3px", mr: 1 }} />
            <Typography variant="body2">
              All mandatory fields (<b>marked *</b>) must be correct to enable the <em>Next</em> button.
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ py: 1 }}>
        <Button
          variant="contained"
          onClick={onClose}
          fullWidth={fullScreen}
          sx={{ borderRadius: 1, fontWeight: 700, fontSize: 16, boxShadow: "0 2px 8px #1976d218" }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
