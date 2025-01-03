import React from 'react';

const SavedResultsComponent = ({ savedResults, onRemove, onUpdate, onSaveToAuction }) => {
  return (
    <div>
      <h2>Assets to save</h2>
      {savedResults.length === 0 ? (
        <p>No assets selected yet.</p>
      ) : (
        <>
        <ul className="results-list">
          {savedResults.map((result, index) => (
            <li key={index} style={{ marginBottom: '10px' }}>
              <a href={result.url} target="_blank" rel="noopener noreferrer">
                {result.assetNumber}
              </a>
              <p>{result.AssetDescription}</p>
              <input
                type="text"
                value={result.reservePrice || ''}
                placeholder="Reserve price"
                onChange={(e) =>
                  onUpdate(result, { reservePrice: e.target.value })
                }
                style={{
                  display: 'block',
                  marginTop: '10px',
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                }}
              /> &nbsp;
              <p>
                <button
                  onClick={() => onRemove(result)}
                  style={{ marginTop: '5px', background: 'red', color: 'white' }}
                >
                  Remove
                </button>
              </p>
            </li>
          ))}
          <button onClick={onSaveToAuction}>Save to auction</button>
        </ul>
        </>
      )}
    </div>
  );
};

export default SavedResultsComponent;
