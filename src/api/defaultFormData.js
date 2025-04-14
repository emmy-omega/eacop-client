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
    applicantLevel: 'EACOP',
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
        itemType: 'Vehicle',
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
            instanceId: 0,
            benefit: 'VAT',
            amount: 0,
            itemId: 0,
            taxHead: 'VAT'
          }
        ],
        reviews: [
          {
            instanceId: 0,
            amount: 0,
            quantity: 0,
            approved: true,
            rejection: '',
            transactionItem: 0,
            remarks: {
              message: '',
              applicationStatus: 0,
              review: 0,
              author: ''
            },
            benefitsBreakDown: [
              {
                instanceId: 0,
                benefit: 'VAT',
                amount: 0,
                review: 0
              }
            ]
          }
        ],
        application: 0
      }
    ]
  },
  remarks: [
    {
      message: '',
      applicationStatus: 0,
      review: 0,
      author: ''
    }
  ],
  attachments: [
    {
      attachmentType: 'Local Purchase Order',
      fileName: '',
      fileDescription: '',
      fileType: '',
      fileContent: ['']
    }
  ],
  status: '',
  verificationLevel: 'NONE'
};
