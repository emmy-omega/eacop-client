const disposalDataList = [
  {
    SerialNumber: 'SN67890',
    AssetType: 'Electronics',
    AssetCode: 'ELEC101',
    AssetDescription: '42-inch Smart LED TV',
    Quantity: '5',
    Currency: 'USD',
    ReservePrice: '300',
    Location: 'Mbarara',
    LOTNumber: 'LOT001',
    NameofBuyer: 'John Doe',
    BuyersAddress: 'Kampala',
    BuyersContact: '+256701234567',
    PRN: 'PRN001234',
    PRNStatus: 'Paid',
    AmountPaid: '300',
    PaymentDate: '2024-12-01',
    HandoverApprovalDate: '2024-12-05',
    ListofBidders: [
      { Name: 'Alice Smith', BidPrice: '350' },
      { Name: 'Bob Johnson', BidPrice: '320' },
      { Name: 'Clara Williams', BidPrice: '310' }
    ],
    BiddingOfferPrices: '350, 320, 310'
  },
  {
    SerialNumber: 'SN12345',
    AssetType: 'Furniture',
    AssetCode: 'FURN202',
    AssetDescription: 'Office Desk Set',
    Quantity: '2',
    Currency: 'USD',
    ReservePrice: '150',
    Location: 'Kampala Office',
    LOTNumber: 'LOT002',
    NameofBuyer: 'Jane Doe',
    BuyersAddress: 'Makerere Road',
    BuyersContact: '+256702345678',
    PRN: 'PRN002345',
    PRNStatus: 'Not Paid',
    AmountPaid: '0',
    PaymentDate: '',
    HandoverApprovalDate: '2024-12-05',
    ListofBidders: [
      { Name: 'Michael Brown', BidPrice: '160' },
      { Name: 'Sarah Lee', BidPrice: '155' }
    ],
    BiddingOfferPrices: '160, 155'
  },
  {
    SerialNumber: 'SN78901',
    AssetType: 'Appliances',
    AssetCode: 'APPL303',
    AssetDescription: 'Washing Machine',
    Quantity: '3',
    Currency: 'USD',
    ReservePrice: '400',
    Location: 'Jinja',
    LOTNumber: 'LOT003',
    NameofBuyer: 'Peter Parker',
    BuyersAddress: 'Main Street Jinja',
    BuyersContact: '+256703456789',
    PRN: 'PRN003456',
    PRNStatus: 'Paid',
    AmountPaid: '400',
    PaymentDate: '2024-12-02',
    HandoverApprovalDate: '2024-12-06',
    ListofBidders: [
      { Name: 'Nina Torres', BidPrice: '420' },
      { Name: 'Victor Martinez', BidPrice: '410' },
      { Name: 'Oscar Thompson', BidPrice: '405' }
    ],
    BiddingOfferPrices: '420, 410, 405'
  },
  {
    SerialNumber: 'SN11223',
    AssetType: 'Vehicles',
    AssetCode: 'VEH401',
    AssetDescription: 'Sedan Car 2020',
    Quantity: '1',
    Currency: 'USD',
    ReservePrice: '15,000',
    Location: 'Kampala',
    LOTNumber: 'LOT004',
    NameofBuyer: 'Emma Brown',
    BuyersAddress: 'Nsambya',
    BuyersContact: '+256704567890',
    PRN: 'PRN004567',
    PRNStatus: 'Not Paid',
    AmountPaid: '0',
    PaymentDate: '',
    HandoverApprovalDate: '2024-12-05',
    ListofBidders: [
      { Name: 'James Carter', BidPrice: '16,000' },
      { Name: 'Lydia Thomas', BidPrice: '15,500' }
    ],
    BiddingOfferPrices: '16,000, 15,500'
  }
];

export default disposalDataList;
