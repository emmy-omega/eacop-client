import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import {
  Alert,
  AlertTitle,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Slide,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AssignmentTurnedIn as AssignmentTurnedInIcon,
  Autorenew as AutorenewIcon,
  Business as BusinessIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  Close as CloseIcon,
  ContentPasteRounded as ContentPasteRoundedIcon,
  Dialpad as DialpadIcon,
  EditNote as EditNoteIcon,
  ErrorOutlineRounded as ErrorOutlineRoundedIcon,
  InfoOutlined as InfoOutlinedIcon,
  PhoneAndroid as PhoneAndroidIcon,
  Public as PublicIcon,
  Search as SearchIcon,
  ShieldOutlined as ShieldOutlinedIcon,
  WorkOutlineRounded as WorkOutlineRoundedIcon
} from "@mui/icons-material";

import { ALL_COUNTRIES } from "../application-stepper-components/countries";
import ApplicationsApis from "../apis/ApplicationsApis";
import TinValidateApi from "../apis/TinValidationApi";
import useAuth from "hooks/useAuth";

const TIN_REGEX = /^\d{10}$/;
const UG_PHONE_REGEX = /^(07|03)\d{8}$/;
const TOP_COUNTRIES = Object.freeze(["Uganda", "Tanzania", "Kenya"]);
const NON_RESIDENT_PROXY_TIN = "1019027017";

const PURPOSES_REQUIRE_REFERENCE = new Set([
  "TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL",
  "LOCAL_SUPPLY_PAYMENT_AMENDMENT"
]);

const ALLOWED_REFERENCE_STATUSES = new Set([
  "NOT_RECOMMENDED",
  "CONTRACTOR_REJECTED",
  "REJECTED"
]);

const SlideUpTransition = forwardRef(function SlideUpTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const SlideDownTransition = forwardRef(function SlideDownTransition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const normalizeUgPhone = (value) => {
  const raw = String(value || "").replace(/\D/g, "");

  if (!raw) return "";

  // Local Uganda formats: 07XXXXXXXX or 03XXXXXXXX
  if (/^(07|03)\d{8}$/.test(raw)) return raw;

  // International Uganda formats: 2567XXXXXXXX or 2563XXXXXXXX
  if (/^256(7|3)\d{8}$/.test(raw)) return `0${raw.slice(3)}`;

  return raw.slice(0, 10);
};

const titleCaseStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const resolveLoginTin = (user) => {
  if (!user) return "";

  const candidates = [
    user.tin,
    user.TIN,
    user.taxpayerTin,
    user.taxpayerTIN,
    user.username,
    user.userName,
    user.preferred_username,
    user.unique_name,
    Array.isArray(user?.attributes?.tin) ? user.attributes.tin[0] : user?.attributes?.tin
  ]
    .filter(Boolean)
    .map(String)
    .map((item) => item.trim());

  return candidates.find((candidate) => TIN_REGEX.test(candidate)) || "";
};

const extractErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  const status = error?.response?.status;
 const apiMessage =
  error?.response?.data?.errorDescription ||
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.response?.data?.detail ||
  error?.response?.data?.data?.message ||
  error?.message;
  if (status === 401) return "You must be signed in to continue.";
  if (status === 403) return "You are not authorized to perform this action.";
  if (status === 404) return "No matching record was found.";
  if (status >= 500) return "The service is temporarily unavailable. Please try again.";

  return apiMessage || fallback;
};

const getSupplierNameFromUser = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim();

const getReferenceStatus = (record) => {
  const raw = record?.status ?? record?.applicationStatus ?? record?.currentStatus;
  return raw ? String(raw).trim().toUpperCase() : "";
};

const getReferenceSupplierName = (record) =>
  record?.supplierDetails?.legalName ||
  record?.supplierDetails?.tradingName ||
  record?.supplierName ||
  "Reference valid";

const mapTinPayloadToSupplier = ({
  response,
  previousSupplier,
  forcedTin
}) => {
  const taxpayerType =
    response?.taxpayerType ||
    (response?.brn ? 'NOIN' : response?.nin ? 'INDI' : '') ||
    previousSupplier?.taxpayerType;

  const taxpayerName =
    response?.taxpayerName ||
    response?.registeredName ||
    response?.legalName ||
    response?.businessName ||
    response?.buildName ||
    response?.contactPerson ||
    previousSupplier?.legalName ||
    '';

  const normalizedMobile = normalizeUgPhone(
    response?.mobileNumber ||
      response?.contactNumber ||
      response?.phoneNumber ||
      previousSupplier?.mobileNumber ||
      previousSupplier?.contactPersonNumber
  );

  const emailAddress =
    response?.taxpayerEmail ||
    response?.emailAddress ||
    response?.email ||
    previousSupplier?.emailAddress ||
    '';

  const nextSupplier = {
    ...previousSupplier,

    taxpayerType,

    tin:
      response?.tin ||
      forcedTin ||
      previousSupplier?.tin ||
      '',

    legalName: taxpayerName,
    tradingName:
      response?.tradingName ||
      response?.tradeName ||
      response?.businessName ||
      taxpayerName,

    emailAddress,

    mobileNumber: normalizedMobile,
    contactPersonNumber: normalizedMobile,

    contactPerson:
      response?.contactPerson ||
      previousSupplier?.contactPerson ||
      '',

    registrationStatus:
      response?.registrationStatus ||
      previousSupplier?.registrationStatus ||
      '',

    countryOfIncorporation:
      response?.country ||
      previousSupplier?.countryOfIncorporation ||
      '',

    applicantLevel:
      forcedTin === NON_RESIDENT_PROXY_TIN
        ? 'L1'
        : previousSupplier?.applicantLevel
  };

  /*
   * Set BRN whenever returned.
   * Do not depend only on taxpayerType because some API responses omit it.
   */
  if (response?.brn) {
    nextSupplier.brn = response.brn;
    nextSupplier.brnLocked = true;
  }

  if (taxpayerType === 'NOIN') {
    nextSupplier.brn =
      response?.brn ||
      previousSupplier?.brn ||
      '';

    nextSupplier.brnLocked = true;
  }

  if (taxpayerType === 'INDI') {
    const nin =
      response?.nin ||
      previousSupplier?.nin ||
      previousSupplier?.individualIdNumber ||
      '';

    nextSupplier.nin = nin;
    nextSupplier.brn = nin;
    nextSupplier.individualIdNumber = nin;
    nextSupplier.brnLocked = false;
  }

  return nextSupplier;
};

function useMountedRef() {
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return mountedRef;
}

const SectionCard = memo(function SectionCard({ icon, title, subtitle, action, children, sx }) {
  const theme = useTheme();

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 1.75, sm: 2 },
        borderRadius: 3,
        borderColor: alpha(theme.palette.divider, 0.9),
        bgcolor: theme.palette.background.paper,
        ...sx
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        sx={{ mb: subtitle ? 1.5 : 1 }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              color: theme.palette.primary.main,
              flexShrink: 0
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 900, color: "text.primary" }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.2 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        {action}
      </Stack>
      {children}
    </Paper>
  );
});

const InfoField = memo(function InfoField({ label, value }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        border: `1px solid ${alpha(theme.palette.divider, 0.9)}`,
        borderRadius: 2,
        bgcolor: alpha(theme.palette.background.paper, 0.94),
        p: 1.35,
        height: "100%",
        minHeight: 76,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center"
      }}
    >
      <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 800, mt: 0.45, color: "text.primary" }}>
        {value || "—"}
      </Typography>
    </Box>
  );
});

const ValidationMessage = memo(function ValidationMessage({
  valid,
  severity,
  message
}) {
  if (!message) return null;

  const resolvedSeverity =
    severity || (valid ? "success" : "error");

  const isSuccess = resolvedSeverity === "success";

  return (
    <Stack
      role="status"
      aria-live="polite"
      direction="row"
      spacing={0.65}
      alignItems="center"
      sx={{
        mt: 0.75,
        color: isSuccess ? "success.main" : "error.main"
      }}
    >
      {isSuccess ? (
        <CheckCircleOutlineIcon
          fontSize="small"
          sx={{ fontSize: 17 }}
        />
      ) : (
        <ErrorOutlineRoundedIcon
          fontSize="small"
          sx={{ fontSize: 17 }}
        />
      )}

      <Typography
        variant="caption"
        sx={{
          color: "inherit",
          fontWeight: 800,
          lineHeight: 1.5
        }}
      >
        {message}
      </Typography>
    </Stack>
  );
});

function SupplierImporterStep({ formData = {}, setFormData, onNext, onBack }) {
  const { user } = useAuth();
  const theme = useTheme();
  const downSm = useMediaQuery(theme.breakpoints.down("sm"));
  const mountedRef = useMountedRef();
  const referenceAbortRef = useRef(null);
  const tinRunIdRef = useRef(0);

  const supplierDetails = formData?.supplierDetails || {};
  const requiresRef = PURPOSES_REQUIRE_REFERENCE.has(formData?.applicationPurpose);
  const loginTin = useMemo(() => resolveLoginTin(user), [user]);

  const countryOptions = useMemo(() => {
    const uniqueCountries = new Set(ALL_COUNTRIES || []);
    TOP_COUNTRIES.forEach((country) => uniqueCountries.delete(country));

    const sortedCountries = Array.from(uniqueCountries).sort((first, second) =>
      first.localeCompare(second)
    );

    return [...TOP_COUNTRIES, ...sortedCountries];
  }, []);

  const roles = useMemo(
    () =>
      (user?.roles || []).map((role) =>
        typeof role === "string" ? role : role?.name || role?.label || ""
      ),
    [user?.roles]
  );

  const hasApproverRole = useMemo(() => {
    const normalizedRoles = roles.map((role) => String(role).toLowerCase());
    return (
      normalizedRoles.includes("eacop_approver") ||
      normalizedRoles.includes("admin") ||
      roles.includes("EACOP ADMINISTRATOR")
    );
  }, [roles]);

  const [refNo, setRefNo] = useState(
    formData?.transactionDetails?.originalCertificateNumber || ""
  );
  const [refLoading, setRefLoading] = useState(false);
  const [refValidated, setRefValidated] = useState(false);
  const [refMsg, setRefMsg] = useState("");
  const [autoRefAttempted, setAutoRefAttempted] = useState(false);

  const [tinLoading, setTinLoading] = useState(false);
  const [tinValidated, setTinValidated] = useState(false);
  const [tinMsg, setTinMsg] = useState("");
  const [autoTinAttempted, setAutoTinAttempted] = useState(false);

  const [proxyActive, setProxyActive] = useState(false);
  const [proxyConfirmOpen, setProxyConfirmOpen] = useState(false);
  const [proxyLoading, setProxyLoading] = useState(false);

  const [openInfo, setOpenInfo] = useState(false);
  const [openInvalid, setOpenInvalid] = useState(false);
  const [invalidList, setInvalidList] = useState([]);
  const [showBrnAlert, setShowBrnAlert] = useState(true);

  const isCompany = supplierDetails.taxpayerType === "NOIN";
  const isIndividual = supplierDetails.taxpayerType === "INDI";
  const contactValue = normalizeUgPhone(supplierDetails.mobileNumber ?? supplierDetails.contactPersonNumber);
  const workLocationValue = String(supplierDetails.workLocation ?? "").trim();
  const usingLoginTin = Boolean(loginTin) && !proxyActive;

  const isLevelValid = Boolean(supplierDetails.applicantLevel);
  const isTinValid = TIN_REGEX.test(supplierDetails.tin || "");
  const isBrnValid = isCompany ? Boolean(supplierDetails.brn) : true;
  const isContactValid = UG_PHONE_REGEX.test(contactValue);
  const isWorkLocationValid = workLocationValue.length > 0;

  const isFormValid =
    isLevelValid &&
    isTinValid &&
    tinValidated &&
    isBrnValid &&
    isContactValid &&
    isWorkLocationValid &&
    (!requiresRef || refValidated);

  const updateSupplierDetails = useCallback(
    (patchOrFactory) => {
      setFormData((previous) => {
        const previousSupplier = previous?.supplierDetails || {};
        const patch =
          typeof patchOrFactory === "function" ? patchOrFactory(previousSupplier, previous) : patchOrFactory;

        return {
          ...previous,
          supplierDetails: {
            ...previousSupplier,
            ...patch
          }
        };
      });
    },
    [setFormData]
  );

  useEffect(() => {
    if (!user) return;

    const name = getSupplierNameFromUser(user);

    setFormData((previous) => {
      const previousSupplier = previous?.supplierDetails || {};
      const nextLegalName = previousSupplier.legalName || name;
      const nextTradingName = previousSupplier.tradingName || name;
      const nextEmail = previousSupplier.emailAddress || user.email || "";

      if (
        previousSupplier.legalName === nextLegalName &&
        previousSupplier.tradingName === nextTradingName &&
        previousSupplier.emailAddress === nextEmail
      ) {
        return previous;
      }

      return {
        ...previous,
        supplierDetails: {
          ...previousSupplier,
          legalName: nextLegalName,
          tradingName: nextTradingName,
          emailAddress: nextEmail
        }
      };
    });
  }, [setFormData, user]);

  useEffect(() => {
    return () => {
      referenceAbortRef.current?.abort?.();
    };
  }, []);

  const prefillFromReferenceData = useCallback(
    (record, referenceTyped) => {
      const safeAttachments = Array.isArray(record?.attachments) ? record.attachments : [];

      setFormData((previous) => {
        const previousSupplier = previous?.supplierDetails || {};
        const nextSupplier = {
          ...previousSupplier,
          ...(record?.supplierDetails || {}),
          brnLocked:
            record?.supplierDetails?.taxpayerType === "NOIN" || previousSupplier.brnLocked || false
        };

        return {
          ...previous,
          applicationPurpose: previous?.applicationPurpose,
          supplierDetails: nextSupplier,
          clientDetails: {
            ...(previous?.clientDetails || {}),
            ...(record?.clientDetails || {})
          },
          contractDetails: {
            ...(previous?.contractDetails || {}),
            ...(record?.contractDetails || {})
          },
          transactionDetails: {
            ...(previous?.transactionDetails || {}),
            ...(record?.transactionDetails || {}),
            originalCertificateNumber:
              referenceTyped || record?.transactionDetails?.originalCertificateNumber || ""
          },
          attachments: safeAttachments
        };
      });
    },
    [setFormData]
  );

  const handleValidateReference = useCallback(
    async (explicitReference) => {
      const value = String(explicitReference ?? refNo ?? "").trim();

      if (!value) {
        setRefValidated(false);
        setRefMsg("Enter an EACOP reference number first.");
        return false;
      }

      referenceAbortRef.current?.abort?.();
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      referenceAbortRef.current = controller;

      setRefLoading(true);
      setRefMsg("");
      setRefValidated(false);

      try {
        const result = await ApplicationsApis.fetchApplicationByReference(value, controller?.signal);

        if (!mountedRef.current) return false;

        if (!result) {
          setRefMsg(
            "We could not find an EACOP application with this reference under your account. Confirm the number or use the account that created it."
          );
          return false;
        }

        const refStatus = getReferenceStatus(result);
        const statusIsAllowed = !refStatus || ALLOWED_REFERENCE_STATUSES.has(refStatus);
        const readableStatus = titleCaseStatus(refStatus);

        if (refStatus && !statusIsAllowed) {
          setRefMsg(
            `This application is currently in status “${readableStatus}” and cannot be amended. Only Not Recommended, Contractor Rejected, or Rejected applications can be used.`
          );
          return false;
        }

        prefillFromReferenceData(result, value);
        setRefValidated(true);
        setRefMsg(
          refStatus
            ? `Reference valid — ${getReferenceSupplierName(result)} (${readableStatus}).`
            : `Reference valid — ${getReferenceSupplierName(result)}.`
        );
        return true;
      } catch (error) {
        if (mountedRef.current && error?.code !== "ERR_CANCELED") {
          setRefMsg(
            extractErrorMessage(
              error,
              "Lookup failed. Check the reference number and try again."
            )
          );
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setRefLoading(false);
        }
      }
    },
    [mountedRef, prefillFromReferenceData, refNo]
  );

  useEffect(() => {
    if (!requiresRef) return;
    if (!refNo?.trim()) return;
    if (autoRefAttempted) return;

    setAutoRefAttempted(true);
    handleValidateReference(refNo);
  }, [autoRefAttempted, handleValidateReference, refNo, requiresRef]);

  const handleValidateTin = useCallback(
    async (forcedTin) => {
      const tinToUse = String(forcedTin ?? supplierDetails.tin ?? "").trim();
      const runId = tinRunIdRef.current + 1;
      tinRunIdRef.current = runId;

      if (!tinToUse) {
        setTinValidated(false);
        setTinMsg("Enter TIN first.");
        return false;
      }

      if (!TIN_REGEX.test(tinToUse)) {
        setTinValidated(false);
        setTinMsg("TIN must be exactly 10 digits.");
        return false;
      }

      setTinLoading(true);
      setTinMsg("");

      try {
        const response = await TinValidateApi.getTinDetails(tinToUse);

        if (!mountedRef.current || tinRunIdRef.current !== runId) return false;

        setFormData((previous) => {
          const previousSupplier = previous?.supplierDetails || {};

          return {
            ...previous,
            supplierDetails: mapTinPayloadToSupplier({
              response,
              previousSupplier,
              forcedTin: tinToUse
            })
          };
        });

       const validatedTaxpayerName = String(
  response?.taxpayerName || ''
).trim();

if (!validatedTaxpayerName) {
  throw new Error(
    'TIN validation succeeded, but the registered taxpayer name was not returned.'
  );
}

setTinValidated(true);

setTinMsg(
  `TIN registered — ${validatedTaxpayerName}.`
);

return true;

setTinMsg(`TIN valid — ${validatedName}.`);
        return true;
      } catch (error) {
        if (mountedRef.current && tinRunIdRef.current === runId) {
          setTinValidated(false);
          setTinMsg(extractErrorMessage(error, "TIN validation failed. Please try again."));
        }
        return false;
      } finally {
        if (mountedRef.current && tinRunIdRef.current === runId) {
          setTinLoading(false);
        }
      }
    },
    [mountedRef, setFormData, supplierDetails.tin]
  );

  useEffect(() => {
    if (proxyActive) return;
    if (!loginTin) return;
    if (autoTinAttempted) return;

    updateSupplierDetails({ tin: loginTin });
    setAutoTinAttempted(true);
    handleValidateTin(loginTin);
  }, [autoTinAttempted, handleValidateTin, loginTin, proxyActive, updateSupplierDetails]);

  const activateProxy = useCallback(async () => {
    setProxyLoading(true);
    updateSupplierDetails({ tin: NON_RESIDENT_PROXY_TIN });

    const ok = await handleValidateTin(NON_RESIDENT_PROXY_TIN);

    if (ok && mountedRef.current) {
      setProxyActive(true);
    }

    if (mountedRef.current) {
      setProxyLoading(false);
      setProxyConfirmOpen(false);
    }
  }, [handleValidateTin, mountedRef, updateSupplierDetails]);

  const exitProxy = useCallback(() => {
    setProxyActive(false);

    if (loginTin) {
      updateSupplierDetails({ tin: loginTin });
      handleValidateTin(loginTin);
      return;
    }

    updateSupplierDetails({
      tin: "",
      taxpayerType: undefined,
      brn: "",
      brnLocked: false
    });
    setTinValidated(false);
    setTinMsg("");
  }, [handleValidateTin, loginTin, updateSupplierDetails]);

  const handleReferenceInputChange = useCallback((event) => {
    setRefNo(event.target.value.trim());
    setRefValidated(false);
    setRefMsg("");
    setAutoRefAttempted(false);
  }, []);

  const handlePasteReference = useCallback(async () => {
    try {
      if (!navigator?.clipboard?.readText) {
        setRefMsg("Clipboard access is not available in this browser.");
        setRefValidated(false);
        return;
      }

      const text = await navigator.clipboard.readText();
      const nextReference = String(text || "").trim();

      if (nextReference) {
        setRefNo(nextReference);
        setRefValidated(false);
        setRefMsg("Reference pasted. Validate it to continue.");
        setAutoRefAttempted(false);
      }
    } catch {
      setRefValidated(false);
      setRefMsg("Could not read from clipboard. Paste the reference manually.");
    }
  }, []);

  const handleTinInputChange = useCallback(
    (event) => {
      const tin = event.target.value.replace(/\D/g, "").slice(0, 10);
      updateSupplierDetails({ tin, taxpayerType: undefined });
      setTinValidated(false);
      setTinMsg("");
    },
    [updateSupplierDetails]
  );

  const handleCountryChange = useCallback(
    (_, value) => {
      updateSupplierDetails({ countryOfIncorporation: value || "" });
    },
    [updateSupplierDetails]
  );

  const handleCountryInputChange = useCallback(
    (_, inputValue, reason) => {
      if (reason === "reset") return;

      const typed = String(inputValue || "").trim();
      if (!typed) {
        updateSupplierDetails({ countryOfIncorporation: "" });
        return;
      }

      const match = ALL_COUNTRIES.find(
        (country) => country.toLowerCase() === typed.toLowerCase()
      );

      if (match) {
        updateSupplierDetails({ countryOfIncorporation: match });
      }
    },
    [updateSupplierDetails]
  );

  const filterCountryOptions = useCallback((options, state) => {
    const query = String(state.inputValue || "").trim().toLowerCase();
    const top = options.filter((country) => TOP_COUNTRIES.includes(country));

    if (query.length < 2) {
      return top;
    }

    const rest = options.filter((country) => !TOP_COUNTRIES.includes(country));
    return [...top, ...rest.filter((country) => country.toLowerCase().includes(query))];
  }, []);

  const handleContactChange = useCallback(
    (event) => {
      const mobileNumber = event.target.value.replace(/\D/g, "").slice(0, 10);
      updateSupplierDetails({ mobileNumber, contactPersonNumber: mobileNumber });
    },
    [updateSupplierDetails]
  );

  const handleWorkLocationChange = useCallback(
    (event) => {
      updateSupplierDetails({ workLocation: event.target.value });
    },
    [updateSupplierDetails]
  );

  const validationErrors = useMemo(() => {
    const errors = [];

    if (!isLevelValid) errors.push("Contractor Level is required.");
    if (!isTinValid) errors.push("TIN must be exactly 10 digits.");
    if (!tinValidated) errors.push("TIN must be validated.");
    if (!isBrnValid && isCompany) errors.push("Business Registration Number is required.");

    if (!contactValue) {
      errors.push("Contact Person Number is required.");
    } else if (!isContactValid) {
      errors.push("Contact Person Number must be a valid Ugandan mobile number, e.g. 0771000000 or 0392000000.");
    }

    if (!workLocationValue) errors.push("Work Location is required.");
    if (requiresRef && !refValidated) {
      errors.push("A valid EACOP reference is required for this application purpose.");
    }

    return errors;
  }, [
    contactValue,
    isBrnValid,
    isCompany,
    isContactValid,
    isLevelValid,
    isTinValid,
    refValidated,
    requiresRef,
    tinValidated,
    workLocationValue
  ]);

  const handleNextClick = useCallback(() => {
    if (isFormValid) {
      onNext?.();
      return;
    }

    setInvalidList(validationErrors);
    setOpenInvalid(true);
  }, [isFormValid, onNext, validationErrors]);

  const tinSummaryItems = useMemo(
    () => [
      { label: "Legal Name", value: supplierDetails.legalName },
      { label: "Trading Name", value: supplierDetails.tradingName },
      { label: "Email Address", value: supplierDetails.emailAddress },
      { label: "Contact Number", value: supplierDetails.mobileNumber || supplierDetails.contactPersonNumber },
      {
        label: isIndividual ? "NIN" : "BRN",
        value: isIndividual ? supplierDetails.nin || supplierDetails.individualIdNumber : supplierDetails.brn
      }
    ],
    [
      isIndividual,
      supplierDetails.brn,
      supplierDetails.contactPersonNumber,
      supplierDetails.emailAddress,
      supplierDetails.individualIdNumber,
      supplierDetails.legalName,
      supplierDetails.mobileNumber,
      supplierDetails.nin,
      supplierDetails.tradingName
    ]
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", md: "center" }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              color: theme.palette.primary.main,
              flexShrink: 0
            }}
          >
            <BusinessIcon />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" sx={{ fontWeight: 900, color: "text.secondary", lineHeight: 1 }}>
              Step 2
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 900, color: "text.primary", lineHeight: 1.25 }}>
              Supplier Details
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {supplierDetails.legalName || "Validate TIN to load registered supplier details"}
            </Typography>
          </Box>
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
          {hasApproverRole && (
            <Tooltip title="Apply on behalf of a Non-Resident supplier" arrow>
              <span>
                <Button
                  type="button"
                  size="small"
                  variant="contained"
                  color="secondary"
                  startIcon={<PublicIcon />}
                  onClick={() => setProxyConfirmOpen(true)}
                  disabled={proxyLoading || proxyActive}
                  sx={{ borderRadius: 2, fontWeight: 900 }}
                >
                  Non-Resident Proxy
                </Button>
              </span>
            </Tooltip>
          )}

          <Tooltip title="View guidance for this step" arrow>
            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<InfoOutlinedIcon />}
              onClick={() => setOpenInfo(true)}
              sx={{ borderRadius: 2, fontWeight: 800 }}
            >
              Info
            </Button>
          </Tooltip>
        </Stack>
      </Stack>

     

      {proxyActive && (
        <Alert
          severity="info"
          icon={<ShieldOutlinedIcon />}
          sx={{
            mb: 2,
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.info.main, 0.28)}`,
            bgcolor: alpha(theme.palette.info.main, 0.06)
          }}
          action={
            <Tooltip title="Exit proxy mode" arrow>
              <IconButton size="small" onClick={exitProxy} aria-label="Exit non-resident proxy mode">
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          }
        >
          <AlertTitle sx={{ fontWeight: 900, mb: 0.25 }}>Non-Resident Proxy Active</AlertTitle>
          Using centralized TIN <strong>{NON_RESIDENT_PROXY_TIN}</strong>. Contractor Level has been set to <strong>L1</strong>.
        </Alert>
      )}

      {requiresRef && (
        <SectionCard
          icon={<SearchIcon fontSize="small" />}
          title="Existing EACOP Reference"
          subtitle="Required for amendments and renewals. Only eligible rejected or not-recommended records can be reused."
          sx={{ mb: 2 }}
        >
          <Grid container spacing={1.25} alignItems="flex-start">
            <Grid item xs={12} md={7}>
              <TextField
                size="small"
                fullWidth
                label="EACOP Reference Number"
                placeholder="e.g. EACOPDT250812123"
                value={refNo}
                onChange={handleReferenceInputChange}
                error={Boolean(refMsg) && !refValidated}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
              <ValidationMessage valid={refValidated} message={refMsg} />
            </Grid>

            <Grid item xs={12} sm="auto">
              <Button
                type="button"
                variant="outlined"
                fullWidth={downSm}
                onClick={handlePasteReference}
                startIcon={<ContentPasteRoundedIcon />}
                sx={{ height: 40, borderRadius: 2, fontWeight: 800 }}
              >
                Paste
              </Button>
            </Grid>

            <Grid item xs={12} sm="auto">
              <Button
                type="button"
                variant="contained"
                fullWidth={downSm}
                onClick={() => handleValidateReference()}
                disabled={refLoading || !refNo}
                startIcon={refLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />}
                sx={{ height: 40, borderRadius: 2, fontWeight: 900 }}
              >
                {refLoading ? "Validating…" : "Validate"}
              </Button>
            </Grid>
          </Grid>
        </SectionCard>
      )}

      {showBrnAlert && (
        <Alert
          severity="warning"
          variant="outlined"
          icon={<InfoOutlinedIcon />}
          sx={{ mb: 2, borderRadius: 3, bgcolor: alpha(theme.palette.warning.main, 0.035) }}
          action={
            <IconButton size="small" onClick={() => setShowBrnAlert(false)} aria-label="Close BRN notice">
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          <AlertTitle sx={{ fontWeight: 900 }}>Business Registration Number required</AlertTitle>
          Under the <em>Tax Procedures Code (Amendment) Act&nbsp;2025</em>, every supplier must provide a valid <strong>BRN</strong>. If you do not have one,{' '}
          <Link href="https://obrs.ursb.go.ug/login" target="_blank" rel="noopener noreferrer" underline="hover">
            register through OBRS
          </Link>
          .
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <SectionCard
            icon={<AssignmentTurnedInIcon fontSize="small" />}
            title="Contractor Classification"
            subtitle="Classify the applicant before moving to transaction details."
          >
            <FormControl fullWidth size="small" required error={!isLevelValid && openInvalid}>
              <InputLabel id="supplier-contractor-level-label">Contractor Level</InputLabel>
              <Select
                labelId="supplier-contractor-level-label"
                label="Contractor Level"
                value={supplierDetails.applicantLevel || ""}
                onChange={(event) => updateSupplierDetails({ applicantLevel: event.target.value })}
              >
                <MenuItem value="L1">Level 1 Contractor</MenuItem>
                <MenuItem value="L2">Level 2 Contractor</MenuItem>
              </Select>
            </FormControl>
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SectionCard
            icon={<DialpadIcon fontSize="small" />}
            title="TIN Identity"
            subtitle={usingLoginTin ? "Auto-sourced from the signed-in account." : "Enter and validate the supplier TIN."}
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "flex-start" }}>
              <TextField
                id={usingLoginTin ? "tin-login" : "tin"}
                size="small"
                fullWidth
                
                label={usingLoginTin ? "TIN from login" : "TIN"}
                value={usingLoginTin ? loginTin : supplierDetails.tin || ""}
                onChange={usingLoginTin ? undefined : handleTinInputChange}
                disabled={usingLoginTin}
                required={!usingLoginTin}
                error={
  Boolean(supplierDetails.tin) &&
  (!isTinValid || Boolean(tinMsg && !tinValidated))
}
                helperText={
                  Boolean(supplierDetails.tin) && !isTinValid
                    ? "TIN must be exactly 10 digits."
                    : usingLoginTin
                      ? "Validated against your authenticated profile."
                      : "Enter 10 digits and validate."
                }
                inputProps={{ maxLength: 10, inputMode: "numeric", pattern: "[0-9]{10}" }}
                sx={{
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: tinValidated ? "success.main" : undefined
    },
    "&:hover fieldset": {
      borderColor: tinValidated ? "success.main" : undefined
    },
    "&.Mui-focused fieldset": {
      borderColor: tinValidated ? "success.main" : undefined
    }
  },
  "& .MuiInputLabel-root": {
    color: tinValidated ? "success.main" : undefined
  }
}}
              />

              <Button
                type="button"
                variant="outlined"
                onClick={() => handleValidateTin(usingLoginTin ? loginTin : undefined)}
                disabled={tinLoading || (!usingLoginTin && !supplierDetails.tin)}
                startIcon={tinLoading ? <CircularProgress size={18} color="inherit" /> : <AutorenewIcon />}
                sx={{ height: 40, minWidth: 120, borderRadius: 2, fontWeight: 900 }}
              >
                {tinLoading ? "Validating…" : tinValidated ? "Retry" : "Validate"}
              </Button>
            </Stack>

         <ValidationMessage
  severity={tinValidated ? "success" : "error"}
  message={tinMsg}
/>

            {!loginTin && !proxyActive && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
                No TIN was found in the session. Enter and validate manually.
              </Typography>
            )}
          </SectionCard>
        </Grid>

        {tinValidated && (
          <Grid item xs={12}>
            <SectionCard
              icon={<CheckCircleOutlineIcon fontSize="small" />}
              title="Supplier TIN Details"
              subtitle="Registered details returned by TIN validation. Review before continuing."
              sx={{ bgcolor: alpha(theme.palette.success.main, 0.025), borderColor: alpha(theme.palette.success.main, 0.22) }}
            >
              <Grid container spacing={1.25}>
                {tinSummaryItems.map((item) => (
                  <Grid item xs={12} sm={6} md={item.label === "Email Address" ? 3 : 2.25} key={item.label}>
                    <InfoField label={item.label} value={item.value} />
                  </Grid>
                ))}
              </Grid>
            </SectionCard>
          </Grid>
        )}

        <Grid item xs={12} md={4}>
          <TextFieldWrapper label="Country of Incorporation">
            <Autocomplete
              size="small"
              fullWidth
              options={countryOptions}
              value={supplierDetails.countryOfIncorporation || null}
              onChange={handleCountryChange}
              onInputChange={handleCountryInputChange}
              getOptionLabel={(option) => option || ""}
              isOptionEqualToValue={(option, value) => option === value}
              groupBy={(option) => (TOP_COUNTRIES.includes(option) ? "Top Countries" : "All Countries")}
              filterOptions={filterCountryOptions}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Country of Incorporation"
                  placeholder="Type at least 2 letters to search…"
                />
              )}
            />
          </TextFieldWrapper>
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            size="small"
            label="Contact Person Number"
            required
            fullWidth
            value={supplierDetails.mobileNumber || ""}
            onChange={handleContactChange}
            error={(!contactValue && openInvalid) || (Boolean(contactValue) && !isContactValid)}
            helperText={
              !contactValue && openInvalid
                ? "Required."
                : Boolean(contactValue) && !isContactValid
                  ? "Enter a valid Ugandan mobile number, e.g. 07XXXXXXXXX or 03XXXXXXXX."
                  : "Format: 07XXXXXXXX or 03XXXXXXXX."
            }
            inputProps={{ inputMode: "numeric", maxLength: 10, pattern: "07[0-9]{8}" }}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            size="small"
            label="Work Location"
            required
            fullWidth
            value={supplierDetails.workLocation || ""}
            onChange={handleWorkLocationChange}
            error={!workLocationValue && openInvalid}
            helperText={!workLocationValue && openInvalid ? "Required." : "Town, district, site, or operational location."}
          />
        </Grid>
      </Grid>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        sx={{ mt: 3, pt: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.9)}` }}
      >
        <Button type="button" variant="outlined" onClick={onBack} sx={{ borderRadius: 2, fontWeight: 800 }}>
          Back
        </Button>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
          {!isFormValid && (
            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 360 }}>
              Complete and validate the required details to continue.
            </Typography>
          )}
          <Button
            type="button"
            variant="contained"
            onClick={handleNextClick}
            disabled={tinLoading || refLoading || proxyLoading}
            sx={{ borderRadius: 2, fontWeight: 900, minWidth: 120 }}
          >
            Next
          </Button>
        </Stack>
      </Stack>

      <InfoDialog open={openInfo} onClose={() => setOpenInfo(false)} />

      <InvalidDialog
        open={openInvalid}
        errors={invalidList}
        onClose={() => setOpenInvalid(false)}
      />

      <ProxyConfirmDialog
        open={proxyConfirmOpen}
        loading={proxyLoading}
        onCancel={() => setProxyConfirmOpen(false)}
        onConfirm={activateProxy}
      />
    </Box>
  );
}

const TextFieldWrapper = memo(function TextFieldWrapper({ children }) {
  return <Box sx={{ width: "100%" }}>{children}</Box>;
});

function InvalidDialog({ open, errors, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="sm"
      fullWidth
      TransitionComponent={SlideUpTransition}
      aria-labelledby="supplier-validation-dialog-title"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          border: { xs: "none", sm: `1px solid ${alpha(theme.palette.error.main, 0.18)}` }
        }
      }}
    >
      <DialogTitle
        id="supplier-validation-dialog-title"
        sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 900 }}
      >
        <ErrorOutlineRoundedIcon color="error" />
        Cannot continue yet
      </DialogTitle>

      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Resolve the following items before moving to the next step.
        </Typography>
        <List dense disablePadding>
          {(errors || []).map((error) => (
            <ListItem key={error} disableGutters sx={{ alignItems: "flex-start", py: 0.75 }}>
              <ListItemIcon sx={{ minWidth: 32, mt: 0.2 }}>
                <EditNoteIcon color="error" fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={error}
                primaryTypographyProps={{ variant: "body2", fontWeight: 700 }}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button type="button" variant="contained" color="error" onClick={onClose} fullWidth={fullScreen}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ProxyConfirmDialog({ open, loading, onCancel, onConfirm }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      fullScreen={fullScreen}
      maxWidth="xs"
      fullWidth
      TransitionComponent={SlideDownTransition}
      aria-labelledby="proxy-confirm-dialog-title"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          border: { xs: "none", sm: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}` }
        }
      }}
    >
      <DialogTitle
        id="proxy-confirm-dialog-title"
        sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 900 }}
      >
        <PublicIcon color="secondary" />
        Apply for Non-Resident Supplier
      </DialogTitle>

      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          This will validate centralized TIN <strong>{NON_RESIDENT_PROXY_TIN}</strong> and set Contractor Level to <strong>L1</strong>. You can still review and edit allowed fields before proceeding.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button type="button" color="inherit" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="contained"
          color="secondary"
          onClick={onConfirm}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PublicIcon />}
        >
          {loading ? "Applying…" : "Apply"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function InfoDialog({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const guideItems = [
    {
      icon: <AssignmentTurnedInIcon color="primary" />,
      title: "Contractor Level",
      description: "Classify the supplier as Level 1 or Level 2 before transaction details are captured."
    },
    {
      icon: <CheckCircleOutlineIcon color="success" />,
      title: "TIN Validation",
      description: "The system can use the login TIN, manual TIN entry, or approver-only non-resident proxy mode."
    },
    {
      icon: <SearchIcon color="primary" />,
      title: "Reference Lookup",
      description: "For amendments or renewals, validate the existing reference before pre-filling supplier, client, contract, transaction, and attachment details."
    },
    {
      icon: <DialpadIcon color="action" />,
      title: "BRN / NIN",
      description: "Companies require BRN; individuals use NIN details returned by TIN validation."
    },
    {
      icon: <PhoneAndroidIcon color="info" />,
      title: "Contact & Work Location",
      description: "Provide a valid Ugandan contact number and the supplier’s operational work location."
    }
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="sm"
      fullWidth
      TransitionComponent={SlideUpTransition}
      aria-labelledby="supplier-info-dialog-title"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          border: { xs: "none", sm: `1px solid ${alpha(theme.palette.primary.main, 0.16)}` }
        }
      }}
    >
      <DialogTitle
        id="supplier-info-dialog-title"
        sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 900 }}
      >
        <InfoOutlinedIcon color="primary" />
        Supplier Details Guide
      </DialogTitle>

      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.7 }}>
          This step is organized around focused navigation: validate identity first, classify the supplier, then provide contact and location details. Each entry point gives enough context for users who land directly on this page.
        </Typography>

        <List dense disablePadding>
          {guideItems.map((item) => (
            <ListItem
              key={item.title}
              disableGutters
              sx={{
                alignItems: "flex-start",
                py: 1.1,
                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.75)}`,
                "&:last-of-type": { borderBottom: 0 }
              }}
            >
              <ListItemIcon sx={{ minWidth: 38, mt: 0.2 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.title}
                secondary={item.description}
                primaryTypographyProps={{ variant: "subtitle2", fontWeight: 900 }}
                secondaryTypographyProps={{ variant: "body2", color: "text.secondary", lineHeight: 1.6, mt: 0.25 }}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button type="button" variant="contained" onClick={onClose} fullWidth={fullScreen}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default SupplierImporterStep;
