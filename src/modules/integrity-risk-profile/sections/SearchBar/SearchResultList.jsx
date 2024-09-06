export const SearchResultList = ({ searchResult }) => {
  return <div className="results-list">{<span>{JSON.stringify(searchResult)}</span>}</div>;
};
