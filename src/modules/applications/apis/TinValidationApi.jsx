// src/api/TinValidateApi.js

import axios from 'axios';

// Grab your VITE variables from import.meta.env
const TIN_API_BASE = import.meta.env.VITE_APP_TIN_API; // e.g. http://10.1.70.219:9099/etax-ws/api/v1/taxpayer/view

/**
 * Fetch TIN details from URA’s TIN API.
 * @param {string} tin
 * @returns {Promise<object>} data_item
 */
async function getTinDetails(tin) {
  try {
    // Build the URL against your VITE_APP_TIN_API base
    const url = `${TIN_API_BASE}/taxpayer-details?tin=${encodeURIComponent(tin)}`;

    const response = await axios.get(url);
    const { data } = response;

    if (
      data &&
      data.status &&
      data.status.response_code === "OK-0000" &&
      Array.isArray(data.data) &&
      data.data.length > 0
    ) {
      const dataItem = data.data[0].data_item;
      if (dataItem.registrationStatus === "ACTIVE") {
        return dataItem;
      } else {
        throw new Error("TIN is inactive. Please try again or contact URA.");
      }
    } else {
      throw new Error("TIN validation failed. Please try again or contact URA.");
    }
  } catch (error) {
    console.error("Error fetching TIN details:", error);
    throw error;
  }
}

export const TinValidateApi = {
  getTinDetails,
};

export default TinValidateApi;
