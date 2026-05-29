import { BrowserRouter, Routes, Route, Link } from "react-router";
import Home from "./pages/Home";
import SavedCountries from "./pages/SavedCountries";
import CountryDetail from "./pages/CountryDetail";
import localData from "../localData.js";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      {/* Header with navigation links */}
      <header className="header">
        <Link to="/" className="header__title">
          Where in the World?
        </Link>
        <Link to="/saved" className="header__saved-link">
          Saved Countries
        </Link>
      </header>

      {/* Route each path to its corresponding page component */}
      <Routes>
        <Route path="/" element={<Home countriesData={localData} />} />
        <Route path="/saved" element={<SavedCountries />} />
        <Route path="/country/:cca3" element={<CountryDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
