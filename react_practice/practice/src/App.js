import './App.css';

function App() {
  const name = "Tom"
  return (
    <div className="App">
      <hi
        style={{ 
          color: 'red',
          backgroundColor: 'black',
        }}
      >
        Hello, {name}
      </hi>
    </div>
  );
}

export default App;
