import React from 'react';

const ResultDetailsComponent = ({ result, onBack }) => {
  if (!result) return null;

  return (
    <div>
      <button onClick={onBack} style={{ marginBottom: '20px' }}>
        Back to Results
      </button>
      <h2>{result.assetNumber}</h2>
      <p>{result.assetDescription}</p>
      <p>{result.department}</p>
      <p>{result.location}</p>
      <p>
        <strong>URL:</strong>{' '}
        {/*<a href={result.url} target="_blank" rel="noopener noreferrer">*/}
        {/*  {result.url}*/}
        {/*</a>*/}
      </p>
      {/* Add more fields as needed based on the API response */}
    </div>
  );
};

export default ResultDetailsComponent;
