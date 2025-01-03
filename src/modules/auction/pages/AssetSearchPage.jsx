import React, { useState } from 'react';
import SearchComponent from '../components/assets-search-page/SearchComponent';
import SearchResultsComponent from '../components/assets-search-page/SearchResultsComponent';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import ResultDetailsComponent from '../components/assets-search-page/ResultDetailsComponent';
import SavedResultsComponent from '../components/assets-search-page/SavedResultsComponent';
import { useNavigate } from 'react-router-dom';
import { openSnackbar } from '../../../api/snackbar';

const AssetSearchPage = () => {
  const [results, setResults] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null); // Tracks the selected result
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savedResults, setSavedResults] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const fetchResults = async (query) => {
    setIsLoading(true);
    setError(null);

    try {
      // const response = await fetch(
      //   `https://www.googleapis.com/customsearch/v1?key=YOUR_API_KEY&cx=YOUR_CX&q=${encodeURIComponent(query)}`
      // );
      //
      // if (!response.ok) {
      //   throw new Error(`Error: ${response.statusText}`);
      // }
      //
      // const data = await response.json();
      // setResults(data.results || []); // Adjust for API response structure


      let response = await AuctionPlanApis.searchERPAsset(encodeURIComponent(query));
      if (response.header.response_code === 200 || response.header.response_code === 202) {
        if(response.data.length == 0){
          setResults([
            {
              id: '1',
              assetNumber: 'URA-3050104',
              assetDescription: 'Honda Motor Cycle',
              tagNumber: 'UG 0211',
              assetCategory: 'MOTOR VEHCL',
              department: 'Corporate Services',
              location: 'NAKAWA HEADQUARTERS',
            },
            {
              id: '2',
              assetNumber: 'URA-3050070',
              assetDescription: 'Honda Motor Cycle',
              tagNumber: 'URA-3050070',
              assetCategory: 'MOTOR VEHCL',
              department: 'Corporate Services',
              location: 'NIP BUILDING',
            }
            ])
        }else {
          setResults(response.data || []); // Adjust for API response structure
        }
      } else {
        throw new Error('Error occurred searching ERP');
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectResult = (result) => {
    setSelectedResult(result); // Set the selected result
  };

  const handleSaveResult = (result) => {
    // Check if the result is already saved
    if (!savedResults.some((saved) => saved.assetNumber === result.assetNumber)) {
      setSavedResults([...savedResults, result]);
    } else {
      alert('This result is already saved.');
    }
  };

  const handleRemoveResult = (result) => {
    setSavedResults(savedResults.filter((saved) => saved.assetNumber !== result.assetNumber));
  };

  const handleBack = () => {
    setSelectedResult(null); // Clear the selected result and go back to the results
  };

  const handleUpdateResult = (result, updates) => {
    setSavedResults((prevResults) =>
      prevResults.map((saved) =>
        saved.assetNumber === result.assetNumber ? { ...saved, ...updates } : saved
      )
    );
  };

  const handleSaveToAuction = async () => {
    setIsSubmitting(true);
    try {
      const formattedData = { data : savedResults };

      let response = await AuctionPlanApis.submitAssets(formattedData);
      if (response.header.response_code === 200) {
        openSnackbar({
          open: true,
          message: 'Assets saved Successfully',
          variant: 'alert',
          alert: {
            severity: 'success',
            color: 'success',
            sx: { padding: '30px' }
          }
        });
        navigate(`/assets-management/assets-list`);
      } else {
        throw new Error('Error occurred creating Auction Plan');
      }
    } catch (error) {
      let message = '';

      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.response?.data) {
        message = JSON.stringify(error.response.data);
      } else if (typeof error === 'string') {
        message = error;
      } else {
        message = 'An error occurred';
      }
      openSnackbar({
        open: true,
        message: message,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('API Error:', error);
    }
  }

    const goToAssetList = () => {
      navigate('/assets-management/assets-list');
    };


  return (
    <div className="search-page">
      <h1>Search Page</h1>
      <button onClick={goToAssetList} >Back</button>
      <SearchComponent onSearch={fetchResults} />

      {isLoading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {/*{!selectedResult ? (<>*/}
      {/*  <SearchResultsComponent results={results} onSelect={handleSelectResult} onSave={handleSaveResult} />*/}
      {/*    <SavedResultsComponent savedResults={savedResults} onRemove={handleRemoveResult} />*/}
      {/*  </>*/}
      {/*) : (*/}
      {/*  <ResultDetailsComponent result={selectedResult} onBack={handleBack} />*/}
      {/*)}*/}

      {!selectedResult ? (
        <div className="results-container">
          {/* Search Results Column */}
          <div className="results-column">
            <SearchResultsComponent
              results={results}
              onSelect={handleSelectResult}
              onSave={handleSaveResult}
            />
          </div>

          {/* Saved Results Column */}
          <div className="results-column">
            <SavedResultsComponent
              savedResults={savedResults}
              onRemove={handleRemoveResult}
              onUpdate={handleUpdateResult}
              onSaveToAuction={handleSaveToAuction}
            />
          </div>
        </div>
      ) : (
        <ResultDetailsComponent result={selectedResult} onBack={handleBack} />
      )}

    </div>
  );
};

export default AssetSearchPage;
