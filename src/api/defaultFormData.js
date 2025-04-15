export const defaultFormData = {
  referenceNo: '',
  applicationPurpose: 'LOCAL_SUPPLY_PAYMENT_FIRST_TIME',
  supplierDetails: {
    countryOfIncorporation: '',
    legalName: '',
    tradingName: '',
    mobileNumber: '',
    landlineNumber: '',
    emailAddress: '',
    workLocation: '',
    applicantLevel: '',
    brn: '',
    tin: ''
  },
  clientDetails: {
    clientBRN: '',
    clientTIN: '',
    clientLegalName: '',
    phoneNumber: '',
    clientEmailAddress: '',
    clientApplicantLevel: ''
  },
  contractDetails: {
    contractCategory: '',
    startDate: '',
    endDate: '',
    number: '',
    description: '',
    callOffOrderNumber: '',
    callOffOrderDescription: '',
    purchaseOrderNumber: '',
    purchaseOrderDescription: '',
    currency: '',
    value: 0
  },
  transactionDetails: {
    description: '',
    transactionStartDate: '',
    transactionEndDate: '',
    reviewedTransactionStartDate: '',
    reviewedTransactionEndDate: '',
    originalCertificateNumber: '',
    countryOfUsage: '',
    countryOfPerformance: '',
    isFirstTimeImport: '',
    transactionItems: [
      {
        instanceId: 0,
        itemType: 'Product',
        approved: true,
        benefits: ['VAT'],
        productType: 'GOODS',
        description: '',
        efrisCode: '',
        hsCode: '',
        measureUnit: '',
        currency: '',
        unitPrice: 0,
        quantity: 0,
        amount: 0,
        customsDuty: 0,
        entryNumber: '',
        registeredOwnerName: '',
        vehicleMake: '',
        vehicleChassisNumber: '',
        vehicleEngineNumber: '',
        manufactureYear: '',
        dutiableInvoiceValue: 0,
        dutyOnVehicle: 0,
        vehicleStatus: '',
        verifierRemarks: '',
        rejectionType: '',
        otherRejection: '',
        benefitsBreakDown: [
          {
            benefit: 'VAT',
            amount: 0
          }
        ],
        reviews: []
      }
    ]
  },
  remarks: [],
  attachments: [
    {
      attachmentType: 'Local Purchase Order',
      fileName: '',
      fileDescription: '',
      fileType: '',
      fileContent: ['']
    }
  ],

  verificationLevel: 'NONE'
};
