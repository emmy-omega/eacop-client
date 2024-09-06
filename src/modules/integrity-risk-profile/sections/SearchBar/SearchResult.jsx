export const SearchResult = ({ result, setShowHiddenForm, setShowResultList }) => {
  return (
    <div
      className="search-result"
      onClick={(e) => {
        setShowHiddenForm(true);
        setShowResultList(false);
      }}
    >
      {result}
    </div>
  );
};
