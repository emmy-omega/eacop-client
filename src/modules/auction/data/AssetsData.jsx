
import React, { createContext, useState, useEffect } from 'react';
import AuctionPlanApis from '../apis/AuctionPlanApis';

export const AssetsData = createContext();

export const AssetsProvider = ({ children }) => {
  const [allAssets, setAllAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);


  const fetchData = (pageNumber, orderBy, pageSize) => {
    setLoading(true);
    console.log(`Fetching assets: Page ${pageNumber}, Order By ${orderBy}, Page Size ${pageSize}`);
    AuctionPlanApis.getAllAssets({
      'page-size': pageSize,
      'order-by': orderBy,
      'page-number': pageNumber,
    })
      .then((result) => {
        const fetchedAssets = (result.data || []).map((asset) => ({
          ...asset,
          status: asset.status || 'DRAFT',
        }));
        console.log('Fetched assets:', fetchedAssets);
        setAllAssets(fetchedAssets);
        setTotalItems(result.totalCount || fetchedAssets.length);
      })
      .catch((error) => {
        console.error('Error fetching data:', error?.response || error?.message);
        setAllAssets([]);
        setTotalItems(0);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  /**
   * Submits assets for approval by updating their status to 'PENDING REVIEW'.
   * @param {Array} assetsToSubmit 
   */
  const handleSubmitForApproval = async (assetsToSubmit) => {
    console.log('Submitting assets for approval:', assetsToSubmit);
    try {

      const updatePromises = assetsToSubmit.map((asset) =>
        AuctionPlanApis.approveAssetForLotting(asset.assetNumber, 'PENDING REVIEW')
      );
      await Promise.all(updatePromises);
      console.log('All assets submitted for approval successfully.');

      // Update local state
      setAllAssets((prev) =>
        prev.map((asset) => {
          const found = assetsToSubmit.find(
            (a) => a.assetNumber === asset.assetNumber
          );
          return found ? { ...asset, status: 'PENDING REVIEW' } : asset;
        })
      );


    } catch (error) {
      console.error('Error submitting assets for approval:', error);

    }
  };

  /**
   * Approves or rejects an asset by updating its status.
   * @param {Object} updatedAsset - The asset to update.
   * @param {string} newStatus - The new status ('LOTTED' or 'REJECTED').
   */
  const handleStatusChange = async (updatedAsset, newStatus) => {
    console.log(`Changing status of asset ${updatedAsset.assetNumber} to ${newStatus}`);
    try {
      await AuctionPlanApis.updateAssetStatus(updatedAsset.assetNumber, newStatus);
      console.log(`Asset ${updatedAsset.assetNumber} status updated to ${newStatus} successfully.`);


      setAllAssets((prev) =>
        prev.map((asset) =>
          asset.assetNumber === updatedAsset.assetNumber
            ? { ...asset, status: newStatus }
            : asset
        )
      );
    } catch (error) {
      console.error(`Error updating status for asset ${updatedAsset.assetNumber}:`, error);

    }
  };


  useEffect(() => {

    fetchData(0, 'instanceId', 40);

  }, []);

  return (
    <AssetsData.Provider
      value={{
        allAssets,
        setAllAssets,
        loading,
        totalItems,
        fetchData,
        handleSubmitForApproval,
        handleStatusChange,
      }}
    >
      {children}
    </AssetsData.Provider>
  );
};
