import React, { useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Grid,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    MenuItem,
    Select,
    InputLabel,
    FormControl
} from '@mui/material';

const taxOptions = ["VAT", "EXCISE_DUTY", "WHT0%", "WHT5%", "WHT10%"];
const currencyOptions = [
    { value: "UGX", label: "UGX" },
    { value: "TZS", label: "TZS" },
    { value: "USD", label: "USD" }
];

const TransactionBulkUpload = ({ onBulkUploadSubmit, onCancel }) => {
    const [csvFile, setCsvFile] = useState(null);
    const [previewData, setPreviewData] = useState([]);
    const [openConfirmDialog, setOpenConfirmDialog] = useState(false);

    // Basic CSV parser (assumes header row and comma-separated values)
    const parseCSV = (text) => {
        const lines = text.trim().split("\n");
        const headers = lines[0].split(",").map(h => h.trim());
        const records = lines.slice(1).map(line => {
            const values = line.split(",").map(v => v.trim());
            const record = {};
            headers.forEach((header, index) => {
                record[header] = values[index];
            });
            // Compute amount as unitPrice * quantity, if possible.
            const price = parseFloat(record.unitPrice) || 0;
            const qty = parseFloat(record.quantity) || 0;
            record.amount = price * qty;
            // Tax types: assume they come as a semicolon-separated list in CSV.
            record.taxTypes = record.taxTypes ? record.taxTypes.split(";").map(t => t.trim()) : [];
            return record;
        });
        return records;
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setCsvFile(file);
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target.result;
            const records = parseCSV(text);
            setPreviewData(records);
        };
        reader.readAsText(file);
    };

    // Handler to update a specific field in a preview record.
    const updateRecordField = (index, field, value) => {
        const updatedData = [...previewData];
        if (field === "taxTypes") {
            // When updating taxTypes, convert the comma separated string into an array.
            updatedData[index][field] = typeof value === 'string'
                ? value.split(",").map(v => v.trim()).filter(v => v !== "")
                : value;
        } else {
            updatedData[index][field] = value;
        }
        // Recalculate amount if unitPrice or quantity changed.
        if (field === "unitPrice" || field === "quantity") {
            const price = parseFloat(updatedData[index].unitPrice) || 0;
            const qty = parseFloat(updatedData[index].quantity) || 0;
            updatedData[index].amount = price * qty;
        }
        setPreviewData(updatedData);
    };

    // When user clicks "Submit Bulk Records"
    const handleSubmitBulk = () => {
        if (previewData.length === 0) {
            alert("No records to upload. Please upload a valid CSV file.");
            return;
        }
        // Basic validation: ensure required fields exist in each record.
        for (let rec of previewData) {
            // Check that taxTypes is an array and has at least one entry.
            if (!rec.description || !rec.measureUnit || !rec.unitPrice || !rec.quantity || !rec.currency ||
                !(Array.isArray(rec.taxTypes) && rec.taxTypes.length > 0)) {
                alert("All records must have description, measureUnit, unitPrice, quantity, currency, and at least one tax type.");
                return;
            }
        }
        setOpenConfirmDialog(true);
    };

    const confirmBulkSubmit = () => {
        setOpenConfirmDialog(false);
        // Map each record to the required structure.
        const mappedRecords = previewData.map(rec => ({
            itemType: "Product",
            approved: true,
            productType: "GOODS",
            description: rec.description,
            measureUnit: rec.measureUnit,
            efrisCode: rec.efrisCode || "",
            hsCode: rec.efrisCode || "",
            currency: rec.currency,
            unitPrice: parseFloat(rec.unitPrice),
            quantity: parseFloat(rec.quantity),
            amount: rec.amount,
            benefitsBreakDown: (Array.isArray(rec.taxTypes) ? rec.taxTypes : []).map(tax => ({
                benefit: tax,
                amount: 0
            })),
            customsDuty: 0,
            entryNumber: "",
            registeredOwnerName: "",
            vehicleMake: "",
            vehicleChassisNumber: "",
            vehicleEngineNumber: "",
            manufactureYear: "",
            dutiableInvoiceValue: 0,
            dutyOnVehicle: 0,
            verifierRemarks: "",
            rejectionType: "",
            otherRejection: "",
            reviews: []
        }));
        onBulkUploadSubmit(mappedRecords);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
                Bulk Upload Transaction Items
            </Typography>
            <Button variant="outlined" component="label">
                Select CSV File
                <input type="file" accept=".csv" hidden onChange={handleFileChange} />
            </Button>
            {csvFile && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                    File: {csvFile.name}
                </Typography>
            )}
            {previewData.length > 0 && (
                <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Preview Records
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Description</TableCell>
                                    <TableCell>Measure Unit</TableCell>
                                    <TableCell>Unit Price</TableCell>
                                    <TableCell>Quantity</TableCell>
                                    <TableCell>Amount</TableCell>
                                    <TableCell>Currency</TableCell>
                                    <TableCell>Tax Types</TableCell>
                                    <TableCell>HS Code</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {previewData.map((record, index) => (
                                    <TableRow key={index}>
                                        <TableCell>
                                            <TextField
                                                value={record.description}
                                                onChange={(e) => updateRecordField(index, "description", e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                value={record.measureUnit}
                                                onChange={(e) => updateRecordField(index, "measureUnit", e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                type="number"
                                                value={record.unitPrice}
                                                onChange={(e) => updateRecordField(index, "unitPrice", e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                type="number"
                                                value={record.quantity}
                                                onChange={(e) => updateRecordField(index, "quantity", e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>{record.amount}</TableCell>
                                        <TableCell>
                                            <FormControl fullWidth>
                                                <InputLabel id={`currency-label-${index}`}>Currency</InputLabel>
                                                <Select
                                                    labelId={`currency-label-${index}`}
                                                    value={record.currency}
                                                    onChange={(e) => updateRecordField(index, "currency", e.target.value)}
                                                    label="Currency"
                                                >
                                                    {currencyOptions.map((opt) => (
                                                        <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                // If taxTypes is an array, join it with comma; otherwise show the value directly.
                                                value={Array.isArray(record.taxTypes) ? record.taxTypes.join(", ") : record.taxTypes}
                                                onChange={(e) => updateRecordField(index, "taxTypes", e.target.value)}
                                                helperText="Comma separated (e.g., VAT, WHT5%)"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                value={record.efrisCode || ""}
                                                onChange={(e) => updateRecordField(index, "efrisCode", e.target.value)}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                        <Button variant="contained" onClick={handleSubmitBulk}>
                            Submit Bulk Records
                        </Button>
                    </Box>
                </Box>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button variant="outlined" onClick={onCancel}>Cancel</Button>
            </Box>

            {/* Confirmation Dialog */}
            <Dialog open={openConfirmDialog} onClose={() => setOpenConfirmDialog(false)}>
                <DialogTitle>Confirm Bulk Submission</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to submit these bulk records? Please confirm that all information is correct.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenConfirmDialog(false)}>Cancel</Button>
                    <Button color="primary" onClick={confirmBulkSubmit}>Confirm</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default TransactionBulkUpload;
