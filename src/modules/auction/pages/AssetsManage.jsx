
import React, { useState } from 'react';
import AssetsListTable from '../tables/AssetsListTable';
import ApprovalTable from '../tables/ApprovalTable';

const AssetsManage = () => {

    const [allAssets, setAllAssets] = useState([
        {
            assetNumber: 'A1001',
            assetCategory: 'Electronics',
            assetDescription: 'Laptop',
            location: 'New York',
            reservePrice: 500,
            status: 'DRAFT',
        },
        {
            assetNumber: 'A1002',
            assetCategory: 'Vehicle',
            assetDescription: 'Sedan Car',
            location: 'Boston',
            reservePrice: 1500,
            status: 'REJECTED',
        },
        {
            assetNumber: 'A1003',
            assetCategory: 'Furniture',
            assetDescription: 'Office Chair',
            location: 'Chicago',
            reservePrice: 50,
            status: 'DRAFT',
        },

    ]);


    const handleSubmitForApproval = (assetsPending) => {

        setAllAssets((prev) => {
            return prev.map((asset) => {
                const found = assetsPending.find((a) => a.assetNumber === asset.assetNumber);
                if (found) {
                    return { ...asset, status: 'PENDING REVIEW' };
                }
                return asset;
            });
        });
    };


    const handleStatusChange = (updatedAsset, newStatus) => {
        setAllAssets((prev) =>
            prev.map((asset) =>
                asset.assetNumber === updatedAsset.assetNumber
                    ? { ...updatedAsset, status: newStatus }
                    : asset
            )
        );
    };


    const pendingReviewAssets = allAssets.filter(
        (a) => a.status === 'PENDING REVIEW'
    );

    return (
        <div style={{ display: 'flex', gap: '2rem' }}>

            <div style={{ flex: 1 }}>
                <h2>Assets List (User View)</h2>
                <AssetsListTable
                    allAssets={allAssets}
                    setAllAssets={setAllAssets}
                    onSubmitForApproval={handleSubmitForApproval}
                />
            </div>


            <div style={{ flex: 1 }}>
                <h2>Approval Table (Supervisor View)</h2>
                <ApprovalTable
                    pendingAssets={pendingReviewAssets}
                    onStatusChange={handleStatusChange}
                />
            </div>
        </div>
    );
};

export default AssetsManage;
