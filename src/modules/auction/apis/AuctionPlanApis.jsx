import axiosInstance from 'utils/axios';

const createAuctionPlan = async (formData) => {
  try {
    const response = await axiosInstance.post('/v1.0/auction/plan/register', formData);
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error;
  }
};

const getAllAuctionPlans = async (data, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/auction/plan/all', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching auction plan list:', error);
    throw error;
  }
};

const updateAuctionPlan = async (data, signal) => {
  try {
    const response = await axiosInstance.put('/v1.0/auction/plan/modify', data, { signal: signal });
    return response.data;
  } catch (error) {
    console.error('Error updating auction plan:', error);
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

const submitAssets = async (data) => {
  try {
    const response = await axiosInstance.post('/v1.0/assets/register', data);
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
    throw error;
  }
};

const getAllAssets = async (data, signal) => {
  try {
    const response = await axiosInstance.get(
      '/v1.0/assets',
      {
        params: data
      },
      { signal: signal }
    );


    console.log('Response received:', JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('Error fetching auction plan list:', error);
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

const createAuctionLot = async (payload, auctionId) => {
  try {
    console.log(
      'createAuctionLot -> final axios POST =>',
      `/v1.0/auction/lots/register/${auctionId}`
    );
    console.log('createAuctionLot -> payload:\n', JSON.stringify(payload, null, 2));

    const response = await axiosInstance.post(
      `/v1.0/auction/lots/register/${auctionId}`,
      payload
    );
    return response.data;
  } catch (error) {
    console.error('Error submitting the form:', error);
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



const getRunningPlan = async () => {
  try {
    const response = await axiosInstance.get('/v1.0/auction/plan/running-plan');
    return response.data;
  } catch (error) {

    console.error('Error getting plan:', error);
    throw error;
  }
};

const getAssetImage = async (imageId) => {
  try {
    const response = await axiosInstance.get('/v1/attachment/image', {
      params: {
        instanceId: imageId
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error getting plan:', error);
    throw error;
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


const approveAssetForLotting = async (assetData) => {
  try {

    console.log(
      'approveAssetForLotting - request payload:\n',
      JSON.stringify(assetData, null, 2)
    );

    const response = await axiosInstance.put(
      '/v1.0/assets/approve-for-lotting',
      assetData
    );

    console.log(
      'approveAssetForLotting - response:\n',
      JSON.stringify(response.data, null, 2)
    );

    return response.data;
  } catch (error) {
    console.error('Error submitting asset for lotting:', error);
    throw error;
  }
};
const uploadAttachment = async (formData) => {
  try {
    const response = await axiosInstance.post('/v1.0/attachment/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading attachment:', error);
    throw error;
  }
};

const downloadAttachment = async (attachmentId) => {
  try {
    const response = await axiosInstance.get('/v1.0/attachment/download', {
      params: { attachmentId },
      responseType: 'blob',
    });
    return response;
  } catch (error) {
    console.error('Error downloading attachment:', error);
    throw error;
  }
};
const revertAssetForLotting = async (data) => {
  try {
    const response = await axiosInstance.put('/v1.0/assets/revert-for-lotting', data);
    return response.data;
  } catch (error) {
    console.error('Error reverting asset for lotting:', error);
    throw error;
  }
};
const submitForApproval = async (assignee, payload) => {

  try {
    console.log('submitForApproval - sending data:\n', JSON.stringify(payload, null, 2));
    const response = await axiosInstance.put(
      `/v1.0/assets/submit-for-approval/${assignee}`,
      payload
    );
    console.log('submitForApproval - response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error submitting asset for approval:', error);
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
const publishToPortal = async () => {
  try {

    const response = await axiosInstance.get('/v1.0/assets/SUBMITTED');


    return response.data;
  } catch (error) {
    console.error('Error fetching approved assets:', error);
    throw error;
  }
};

//   try {
//     const response = await axiosInstance.get('/v1.0/assets?page-number=1&page-size=200');


//     if (Array.isArray(response.data.data)) {
//       return response.data.data;
//     } else {
//       throw new Error('Unexpected API response format.');
//     }
//   } catch (error) {
//     console.error('Error fetching assets:', error);
//     throw error;
//   }
// };
// const getAllAssetsBatch = async () => {
//   let allData = [];
//   let pageNumber = 1;
//   const pageSize = 200;

//   while (true) {
//     try {
//       const response = await axiosInstance.get(
//         `/v1.0/assets?page-number=${pageNumber}&page-size=${pageSize}`
//       );

//       if (
//         !response?.data?.data ||
//         !Array.isArray(response.data.data) ||
//         response.data.data.length === 0
//       ) {

//         break;
//       }


//       allData = [...allData, ...response.data.data];


//       pageNumber++;
//     } catch (error) {
//       if (error.response && error.response.status === 404) {

//         break;
//       } else {

//         console.error('Error fetching assets:', error);
//         throw error;
//       }
//     }
//   }

//   return allData;
// };
const getAllAssetsBatch = async () => {
  let allData = [];
  let pageNumber = 1;
  const pageSize = 200;

  while (true) {
    try {
      const response = await axiosInstance.get(
        `/v1.0/assets?page-number=${pageNumber}&page-size=${pageSize}`
      );

      // If no data or empty array, we're done fetching
      if (
        !response?.data?.data ||
        !Array.isArray(response.data.data) ||
        response.data.data.length === 0
      ) {
        break;
      }

      // Accumulate the data
      allData = [...allData, ...response.data.data];

      pageNumber++;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        // If the server responds 404 for the next page, stop fetching
        break;
      } else {
        console.error('Error fetching assets:', error);
        throw error;
      }
    }
  }

  // Sort the final array DESC by `instanceId`
  // (Highest instanceId first)
  allData.sort((a, b) => (b.instanceId || 0) - (a.instanceId || 0));

  return allData;
};



const AuctionPlanApis = {
  createAuctionPlan,
  getAllAuctionPlans,
  updateAuctionPlan,
  searchERPAsset,
  submitAssets,
  getAllAssets, getAllAssetsBatch,
  getAvailableAssetsForLotting,
  createAuctionLot,
  getRunningPlan,
  getAssetImage,
  getPastAuctionPlans,
  approveAssetForLotting,
  uploadAttachment,
  downloadAttachment,
  revertAssetForLotting,
  submitForApproval,
  getFilteredAssets,
  getApprovedAssets,
  getSubmittedAssets,
  publishToPortal, fetchAllLots
};
export default AuctionPlanApis;
