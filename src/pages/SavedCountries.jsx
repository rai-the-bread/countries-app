import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";

// Displays a form to save a country and lists all previously saved countries
function SavedCountries() {
  const [savedCountries, setSavedCountries] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    capital: "",
    population: "",
    region: "",
    flag_url: "",
    cca3: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load saved countries when the page mounts
  useEffect(() => {
    fetchSavedCountries();
  }, []);

  async function fetchSavedCountries() {
    try {
      const res = await fetch(`${API_URL}/api/saved-countries`);
      const data = await res.json();
      setSavedCountries(data);
    } catch (err) {
      setError("Failed to load saved countries.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/saved-countries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          population: parseInt(formData.population, 10) || 0,
        }),
      });

      if (!res.ok) throw new Error("Failed to save country.");

      const newCountry = await res.json();
      setSavedCountries([newCountry, ...savedCountries]);

      // Reset form after successful save
      setFormData({ name: "", capital: "", population: "", region: "", flag_url: "", cca3: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await fetch(`${API_URL}/api/saved-countries/${id}`, { method: "DELETE" });
      setSavedCountries(savedCountries.filter((c) => c.id !== id));
    } catch (err) {
      setError("Failed to delete country.");
    }
  }

  return (
    <main className="saved-countries">
      <h1 className="saved-countries__title">Saved Countries</h1>

      {/* Form to manually save a country */}
      <form className="saved-countries__form" onSubmit={handleSubmit}>
        <h2>Add a Country</h2>

        <div className="form-group">
          <label htmlFor="name">Country Name</label>
          <input id="name" name="name" value={formData.name} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label htmlFor="capital">Capital</label>
          <input id="capital" name="capital" value={formData.capital} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="population">Population</label>
          <input id="population" name="population" type="number" value={formData.population} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="region">Region</label>
          <input id="region" name="region" value={formData.region} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="flag_url">Flag Image URL</label>
          <input id="flag_url" name="flag_url" value={formData.flag_url} onChange={handleChange} placeholder="https://..." />
        </div>

        <div className="form-group">
          <label htmlFor="cca3">Country Code (3 letters)</label>
          <input id="cca3" name="cca3" value={formData.cca3} onChange={handleChange} maxLength={3} placeholder="e.g. USA" />
        </div>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="form-submit">Save Country</button>
      </form>

      {/* List of saved countries */}
      <section className="saved-countries__list">
        <h2>Your Saved Countries</h2>
        {loading && <p>Loading...</p>}
        {!loading && savedCountries.length === 0 && <p>No countries saved yet.</p>}
        {savedCountries.map((country) => (
          <div key={country.id} className="saved-country-item">
            {country.flag_url && (
              <img src={country.flag_url} alt={`Flag of ${country.name}`} className="saved-country-item__flag" />
            )}
            <div className="saved-country-item__info">
              <h3>{country.name}</h3>
              <p>{country.region} {country.capital ? `· ${country.capital}` : ""}</p>
            </div>
            <button className="delete-button" onClick={() => handleDelete(country.id)}>Remove</button>
          </div>
        ))}
      </section>
    </main>
  );
}

export default SavedCountries;
