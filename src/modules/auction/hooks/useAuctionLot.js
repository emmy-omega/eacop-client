import { useState, useEffect } from 'react';
import axios from 'axios';
import AuctionPlanApis from '../apis/AuctionPlanApis';

const TAXPAYER_API_URL = 'http://10.1.70.219:9099/etax-ws/api/v1/taxpayer/view/taxpayer-details';
// const TAXPAYER_API_URL = 'https://stptest.ura.go.ug/etax-ws/api/v1/taxpayer/view/taxpayer-details';

export const useAuctionLot = (lotID) => {
  const [auctionLot, setAuctionLot] = useState({});
  const [taxpayerInfo, setTaxpayerInfo] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAuctionLot = async () => {
      try {
        const result = await AuctionPlanApis.getAuctionLot(lotID);
        setAuctionLot(result.data);

        // Fetch taxpayer info if we have auction data
        if (result.data?.bids) {
          const winningBid = result.data.bids.find((bid) => bid.currentHighest === 'Y');
          if (winningBid?.tin) {
            const response = await axios.get(`${TAXPAYER_API_URL}?tin=${winningBid.tin}`);
            if (response.data.data.length > 0) {
              setTaxpayerInfo(response.data.data[0].data_item);
            }
          }
        }
      } catch (err) {
        setError(err);
        console.error('Error fetching auction data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (lotID) {
      fetchAuctionLot();
    }
  }, [lotID]);

  return { auctionLot, taxpayerInfo, isLoading, error };
}; 