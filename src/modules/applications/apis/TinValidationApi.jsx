import axios from 'axios';

const getTinDetails = async (tin) => {
    try {
        const response = await axios.get(
            `/api/etax-ws/api/v1/taxpayer/view/taxpayer-details?tin=${tin}`
        );
        const data = response.data;
        // Verify that the response contains valid status and at least one data item.
        if (
            data &&
            data.status &&
            data.status.response_code === "OK-0000" &&
            data.data &&
            data.data.length > 0
        ) {
            const dataItem = data.data[0].data_item;
            // Check that registrationStatus is ACTIVE.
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
};

const TinValidateApi = {
    getTinDetails,
};

export default TinValidateApi;
