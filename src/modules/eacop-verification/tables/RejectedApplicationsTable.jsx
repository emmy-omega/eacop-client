
import React from 'react';
import BaseStatusTable from './_BaseStatusTable';

export default function RejectedApplicationsTable(props) {
    return (
        <BaseStatusTable
            {...props}
            desiredStatus="Rejected"
            label="Rejected Applications"
        />
    );
}
