import './searchBox.css';
import '../font/merona.css';

function SearchBox() {
  return (
    <div className="searchBox-Container">
      <img src="src\assets\search.png" alt="" />
      <div className="searchBox-Input">
        <input type="text" className="searchBox-InputBox" />
      </div>
    </div>
  );
}

export default SearchBox;
