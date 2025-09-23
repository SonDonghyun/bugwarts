import './searchBox.css';
import '../font/merona.css';
import search from '../assets/search.png';

function SearchBox() {
  return (
    <div className="searchBox-Container">
      <img src={search} alt="" />
      <div className="searchBox-Input">
        <input type="text" className="searchBox-InputBox" />
      </div>
    </div>
  );
}

export default SearchBox;
