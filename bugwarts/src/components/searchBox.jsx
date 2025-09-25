import './searchBox.css';
import '../font/merona.css';
import search from '../assets/search.png';
import { useUserStore } from '../stores/useUserStore';

function SearchBox() {
  const {
    keyword,
    minpage,
    maxpage,
    protagonist,
    setKeyword,
    fetchBookSearch,
  } = useUserStore();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSearch = async () => {
    
    try {
      const searchRes = fetchBookSearch({ keyword, minpage, maxpage, protagonist })
    } catch(err) {
      console.error("도서 검색 실패: ", err);
    }
  }

  return (
    <div className="searchBox-Container">
      <img src={search} alt="" />
      <div className="searchBox-Input">
        <input
          type="text"
          className="searchBox-InputBox"
          value={keyword || ""}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
}

export default SearchBox;
