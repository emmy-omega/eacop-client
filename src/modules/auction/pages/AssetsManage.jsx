// AssetsManage.jsx
import React, { useState } from 'react';
import AssetsListTable from '../tables/AssetsListTable';
import ApprovalTable from '../tables/ApprovalTable';

const AssetsManage = () => {
    // Single source of truth for all assets in this parent:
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
        // Add as many as needed...
    ]);

    /**
     * The function that runs when the user in AssetsListTable
     * confirms "Submit to Approver" for all "PENDING REVIEW" items.
     * In this simplified approach, we assume those items are already
     * set to "PENDING REVIEW" in the child's local state. The child
     * calls onSubmitForApproval(assetsPending), which we can just keep
     * as is. We do no extra changes here, but you could do an API call
     * or something else.
     */
    const handleSubmitForApproval = (assetsPending) => {
        // For example: ensure they're set to "PENDING REVIEW" in allAssets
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

    /**
     * The function that runs when the supervisor in ApprovalTable
     * Approves (=> LOTTED) or Rejects (=> REJECTED).
     * We update the parent's allAssets so that the new status is reflected
     * throughout the system (i.e. in the user table).
     */
    const handleStatusChange = (updatedAsset, newStatus) => {
        setAllAssets((prev) =>
            prev.map((asset) =>
                asset.assetNumber === updatedAsset.assetNumber
                    ? { ...updatedAsset, status: newStatus }
                    : asset
            )
        );
    };

    // Gather the "PENDING REVIEW" assets for the Approval Table
    const pendingReviewAssets = allAssets.filter(
        (a) => a.status === 'PENDING REVIEW'
    );

    return (
        <div style={{ display: 'flex', gap: '2rem' }}>
            {/* Left side: user table */}
            <div style={{ flex: 1 }}>
                <h2>Assets List (User View)</h2>
                <AssetsListTable
                    allAssets={allAssets}
                    setAllAssets={setAllAssets}
                    onSubmitForApproval={handleSubmitForApproval}
                />
            </div>

            {/* Right side: approval table */}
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
