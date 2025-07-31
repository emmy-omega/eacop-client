import axios from "axios";

const TIN_API_BASE = import.meta.env.VITE_APP_TIN_API;

/**
 * GET /utility/taxpayer_details?tin=…
 *
 * - Returns the raw payload when:
 *     • errorCode === "0"
 *     • registrationStatus === "ACTIVE"
 *   Otherwise throws a descriptive Error.
 */
async function getTinDetails(tin) {
  const url = `${TIN_API_BASE}/utility/taxpayer_details?tin=${encodeURIComponent(
    tin
  )}`;

  try {
    const { data } = await axios.get(url);

    // ❶ Basic shape / happy-path checks – adjust if the endpoint changes
    if (!data || data.errorCode !== "0") {
      throw new Error(
        data?.errorDescription ||
          "TIN validation failed. Please try again or contact URA."
      );
    }

    if (data.registrationStatus !== "ACTIVE") {
      throw new Error("TIN is inactive. Please try again or contact URA.");
    }

    return data; // ← contains tin, brn, nin, taxpayerType, etc.
  } catch (err) {
    console.error("Error fetching TIN details:", err);
    throw err;
  }
}

export default {
  getTinDetails,
};
