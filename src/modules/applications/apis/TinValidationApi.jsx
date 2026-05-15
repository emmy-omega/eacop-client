import axios from "axios";

const TIN_API_BASE = import.meta.env.VITE_APP_API_URL;


async function getTinDetails(tin) {
  const url = `${TIN_API_BASE}utility/taxpayer_details?tin=${encodeURIComponent(
    tin
  )}`;

  try {
    const { data } = await axios.get(url);

    
    if (!data || data.errorCode !== "0") {
      throw new Error(
        data?.errorDescription ||
          "TIN validation failed. Please try again or contact URA."
      );
    }

    if (data.registrationStatus !== "ACTIVE") {
      throw new Error("TIN is inactive. Please try again or contact URA.");
    }

    return data; 
  } catch (err) {
    console.error("Error fetching TIN details:", err);
    throw err;
  }
}

export default {
  getTinDetails,
};
