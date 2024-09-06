import { useState } from 'react';
import { SearchResult } from './SearchResult';

export const SearchResultList = ({ result, setShowHiddenForm }) => {
  const [showResultList, setShowResultList] = useState(true);
  return (
    <div className="results-list">
      {showResultList ? <SearchResult result={result} setShowHiddenForm={setShowHiddenForm} setShowResultList={setShowResultList} /> : null}
    </div>
  );
};
