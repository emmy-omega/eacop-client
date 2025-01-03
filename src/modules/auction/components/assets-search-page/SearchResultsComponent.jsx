import React from 'react';

const SearchResultsComponent = ({ results, onSelect, onSave }) => {
  return (
    <div className="results-list">
      <h2>ERP search results</h2>
      {results.length === 0 ? (
        <p>No results found</p>
      ) : (
        <ul>
          {results.map((result, index) => (
            <li key={index} style={{ marginBottom: '10px' }}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(result); // Pass the selected result to the parent
                }}
                style={{ color: 'blue', textDecoration: 'underline' }}
              >
                {result.assetNumber}
              </a>
              <p>{result.assetDescription}</p>
              <button onClick={() => onSave(result)} style={{ marginTop: '5px' }}>
                Add to List
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchResultsComponent;
