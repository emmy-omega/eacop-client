
import React, { useState } from 'react';
import BaseStatusTable from './_BaseStatusTable';

export default function ApprovedApplicationsTable(props) {
    return (
        <BaseStatusTable
            {...props}
            desiredStatus="Verified"
            label="Approved Applications"
        />
    );
}
