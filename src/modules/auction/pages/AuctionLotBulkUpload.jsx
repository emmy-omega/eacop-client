import React, { useState } from "react";
import {
    Box,
    Button,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Alert,
} from "@mui/material";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";

const AuctionLotBulkUpload = () => {
    const [data, setData] = useState([]);
    const [error, setError] = useState("");

    const acceptedFileTypes = ["text/csv", "application/vnd.ms-excel"];

    const { getRootProps, getInputProps } = useDropzone({
        accept: acceptedFileTypes,
        onDrop: (acceptedFiles) => {
            setError(""); // Reset errors
            const file = acceptedFiles[0];

            if (file) {
                const reader = new FileReader();
                reader.onload = () => {
                    const fileContent = reader.result;

                    Papa.parse(fileContent, {
                        header: true,
                        skipEmptyLines: true,
                        complete: (result) => {
                            if (result.errors.length > 0) {
                                setError("Error parsing file. Please ensure the file is properly formatted.");
                            } else {
                                setData(result.data);
                            }
                        },
                    });
                };
                reader.readAsText(file);
            }
        },
        onDropRejected: () => {
            setError("Unsupported file type. Please upload a CSV or Excel file.");
        },
    });

    const handleUpload = () => {
        // Example: Send the `data` to an API endpoint
        console.log("Uploaded Data:", data);
        alert("Data uploaded successfully!");
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Bulk Upload Auction Assets
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
                Upload a CSV file with the following fields: Asset Category, Asset Number, Asset Description, Dep. Rate, Cost/Revalued Amount, Asset Details, and Location.
            </Typography>

            <Box
                {...getRootProps()}
                sx={{
                    border: "2px dashed #1976d2",
                    borderRadius: "8px",
                    p: 3,
                    textAlign: "center",
                    cursor: "pointer",
                    mb: 3,
                }}
            >
                <input {...getInputProps()} />
                <Typography variant="body1" color="textSecondary">
                    Drag and drop a file here, or click to select a file
                </Typography>
                <Typography variant="caption" display="block">
                    Accepted formats: CSV, Excel
                </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            {data.length > 0 && (
                <>
                    <TableContainer component={Paper} sx={{ mb: 3 }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Asset Category</TableCell>
                                    <TableCell>Asset Number</TableCell>
                                    <TableCell>Asset Description</TableCell>
                                    <TableCell>Dep. Rate</TableCell>
                                    <TableCell>Cost/Revalued Amount</TableCell>
                                    <TableCell>Asset Details</TableCell>
                                    <TableCell>Location</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{row["Asset Category"] || "N/A"}</TableCell>
                                        <TableCell>{row["Asset Number"] || "N/A"}</TableCell>
                                        <TableCell>{row["Asset Description"] || "N/A"}</TableCell>
                                        <TableCell>{row["Dep. Rate"] || "N/A"}</TableCell>
                                        <TableCell>{row["Cost/Revalued Amount"] || "N/A"}</TableCell>
                                        <TableCell>{row["Asset Details"] || "N/A"}</TableCell>
                                        <TableCell>{row["Location"] || "N/A"}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleUpload}
                        fullWidth
                    >
                        Upload Data
                    </Button>
                </>
            )}
        </Box>
    );
};

export default AuctionLotBulkUpload;
