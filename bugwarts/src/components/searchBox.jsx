import './searchBox.css';
import '../font/merona.css';
import search from '../assets/search.png';
import { useUserStore } from '../stores/useUserStore';
import { useNavigate } from "react-router-dom";

function SearchBox() {
  const navigate = useNavigate();

  const {
    keyword,
    setKeyword,
  } = useUserStore();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSearch = async () => {
    
    try {
      const { keyword } = useUserStore.getState();
      
      navigate("/search", {
        state: { 
          results: keyword
        },
    });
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
