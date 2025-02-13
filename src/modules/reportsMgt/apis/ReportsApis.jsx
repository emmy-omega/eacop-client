import axiosInstance from 'utils/axios';



const getAllAuctionPlans = async (data, signal) => {
    try {
        const response = await axiosInstance.get('/v1.0/auction/plan/all', data, { signal: signal });
        return response.data;
    } catch (error) {
        console.error('Error fetching auction plan list:', error);
        throw error;
    }
};



const searchERPAsset = async (query, signal) => {
    try {
        const response = await axiosInstance.get(`/v1.0/assets/search-erp/${query}`, { signal });

        return response.data.data;
    } catch (error) {
        console.error('Error searching asset. ', error);
        throw error;
    }
};

const getAvailableAssetsForLotting = async (data, signal) => {
    try {
        const response = await axiosInstance.get(
            '/v1.0/assets/search-available',
            {
                params: data
            },
            { signal: signal }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching auction plan list:', error);
        throw error;
    }
};


const fetchAllLots = async () => {
    const pageSize = 50;
    let pageNumber = 1;
    let allLots = [];
    let hasMoreData = true;

    try {
        while (hasMoreData) {
            const response = await axiosInstance.get(`/v1.0/auction/lots`, {
                params: {
                    'page-number': pageNumber,
                    'page-size': pageSize,
                },
                headers: {
                    Accept: 'application/json',
                },
            });

            console.log(`Fetch All Lots -> Page ${pageNumber} Data:`, response.data);


            const lots = response.data?.data || [];
            allLots = [...allLots, ...lots];


            hasMoreData = lots.length === pageSize;
            pageNumber += 1;
        }

        console.log('Fetch All Lots -> All Lots:', allLots);
        return allLots;
    } catch (error) {
        console.error('Fetch All Lots -> Error:', error);
        throw new Error('Failed to fetch all lots. Please check the API or network.');
    }
};



const getPastAuctionPlans = async (data) => {
    try {
        const response = await axiosInstance.get('v1.0/auction/plan/past-auctions', {
            params: data
        });
        return response.data;
    } catch (error) {
        console.error('Error getting plan:', error);
        throw error;
    }
};

const getFilteredAssets = async (filter) => {
    try {

        const encoded = encodeURIComponent(filter);
        const response = await axiosInstance.get(`v1.0/assets?filter=${encoded}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching filtered assets:', error);
        throw error;
    }
};
const getApprovedAssets = async () => {
    try {
        const response = await axiosInstance.get('/v1.0/assets/APPROVED');

        return response.data.data;
    } catch (error) {
        console.error('Error fetching approved assets:', error);
        throw error;
    }
};

const getSubmittedAssets = async () => {
    try {

        const response = await axiosInstance.get('/v1.0/assets/SUBMITTED');


        return response.data;
    } catch (error) {
        console.error('Error fetching approved assets:', error);
        throw error;
    }
};
const getDraftedAssets = async () => {
    try {

        const response = await axiosInstance.get('/v1.0/assets/DRAFTED');


        return response.data;
    } catch (error) {
        console.error('Error fetching approved assets:', error);
        throw error;
    }
};
const publishToPortal = async () => {
    try {

        const response = await axiosInstance.get('/v1.0/assets/SUBMITTED');


        return response.data;
    } catch (error) {
        console.error('Error fetching approved assets:', error);
        throw error;
    }
};



const getAllAssetsBatch = async () => {
    let allData = [];
    let pageNumber = 1;
    const pageSize = 200;

    while (true) {
        try {
            const response = await axiosInstance.get(
                `/v1.0/assets?page-number=${pageNumber}&page-size=${pageSize}`
            );


            if (
                !response?.data?.data ||
                !Array.isArray(response.data.data) ||
                response.data.data.length === 0
            ) {
                break;
            }

            allData = [...allData, ...response.data.data];

            pageNumber++;
        } catch (error) {
            if (error.response && error.response.status === 404) {

                break;
            } else {
                console.error('Error fetching assets:', error);
                throw error;
            }
        }
    }


    allData.sort((a, b) => (b.instanceId || 0) - (a.instanceId || 0));

    return allData;
};
const getAssetsSummary = async () => {
    let allData = [];
    let pageNumber = 1;
    const pageSize = 200;

    while (true) {
        try {
            const response = await axiosInstance.get(
                `/v1.0/assets?page-number=${pageNumber}&page-size=${pageSize}`
            );

            // If no data or empty array, break the loop
            if (
                !response?.data?.data ||
                !Array.isArray(response.data.data) ||
                response.data.data.length === 0
            ) {
                break;
            }

            // Accumulate all assets from the current page
            allData = [...allData, ...response.data.data];
            pageNumber++;
        } catch (error) {
            // If 404 on next page, exit the loop
            if (error.response && error.response.status === 404) {
                break;
            } else {
                console.error("Error fetching assets:", error);
                throw error;
            }
        }
    }

    // Sort all assets DESC by `instanceId` (highest first)
    allData.sort((a, b) => (b.instanceId || 0) - (a.instanceId || 0));

    // ---- Group assets by status ----
    const statusCounts = allData.reduce((acc, asset) => {
        // If 'status' is undefined or null, skip or handle default
        const status = asset.status || "Unknown";
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {});

    // ---- Convert grouped object to Recharts PieChart array ----
    // Format -> [ { name: 'Active', value: 20 }, { name: 'Inactive', value: 5 }, ... ]
    const statusData = Object.entries(statusCounts).map(([status, count]) => ({
        name: status,
        value: count,
    }));

    return statusData;
};



const ReportsApis = {

    getAllAuctionPlans,
    getAssetsSummary,
    searchERPAsset,
    getDraftedAssets,
    getAllAssetsBatch,
    getAvailableAssetsForLotting,

    getPastAuctionPlans,

    getFilteredAssets,
    getApprovedAssets,
    getSubmittedAssets,
    publishToPortal, fetchAllLots
};
export default ReportsApis;
