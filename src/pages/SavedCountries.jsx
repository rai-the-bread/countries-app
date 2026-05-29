import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";

function SavedCountries() {
  const [savedCountries, setSavedCountries] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [profile, setProfile] = useState({ full_name: "", email: "", country: "", bio: "" });
  const [profileSaved, setProfileSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSavedCountries();
    fetchProfile();
  }, []);

  async function fetchSavedCountries() {
    try {
      const res = await fetch(`${API_URL}/api/saved-countries`);
      const data = await res.json();
      setSavedCountries(data);
    } catch (err) {
      setError("Failed to load saved countries.");
    } finally {
      setLoadingCountries(false);
    }
  }

  async function fetchProfile() {
    try {
      const res = await fetch(`${API_URL}/api/profile`);
      const data = await res.json();
      if (data.full_name) setProfile(data);
    } catch (err) {
      console.error("Failed to load profile:", err);
    }
  }

  async function handleDelete(id) {
    try {
      await fetch(`${API_URL}/api/saved-countries/${id}`, { method: "DELETE" });
      setSavedCountries(savedCountries.filter((c) => c.id !== id));
    } catch (err) {
      setError("Failed to remove country.");
    }
  }

  function handleProfileChange(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value });
    setProfileSaved(false);
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/api/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      setProfileSaved(true);
    } catch (err) {
      setError("Failed to save profile.");
    }
  }

  const greeting = profile.full_name
    ? `Welcome back, ${profile.full_name}!`
    : "Welcome back, User!";

  return (
    <main className="saved-countries">

      {/* Saved countries grid */}
      <h1 className="saved-countries__title">My Saved Countries</h1>

      {error && <p className="form-error">{error}</p>}

      {loadingCountries && <p>Loading...</p>}

      {!loadingCountries && savedCountries.length === 0 && (
        <p className="saved-countries__empty">
          No countries saved yet. Click a country and hit "Save"!
        </p>
      )}

      <div className="saved-countries__grid">
        {savedCountries.map((country) => (
          <div key={country.id} className="saved-country-card">
            {country.flag_url && (
              <img
                src={country.flag_url}
                alt={`Flag of ${country.name}`}
                className="saved-country-card__flag"
              />
            )}
            <div className="saved-country-card__info">
              <h3 className="saved-country-card__name">{country.name}</h3>
              <p className="saved-country-card__detail">
                <span className="country-card__label">Population: </span>
                {country.population?.toLocaleString()}
              </p>
              <p className="saved-country-card__detail">
                <span className="country-card__label">Region: </span>
                {country.region}
              </p>
              <p className="saved-country-card__detail">
                <span className="country-card__label">Capital: </span>
                {country.capital || "N/A"}
              </p>
            </div>
            <button className="delete-button" onClick={() => handleDelete(country.id)}>
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Profile form */}
      <h2 className="saved-countries__greeting">{greeting}</h2>

      <section className="profile-section">
        <h3 className="profile-section__title">My Profile</h3>
        <form className="profile-form" onSubmit={handleProfileSubmit}>
          <input
            className="profile-form__input"
            name="full_name"
            placeholder="Full Name"
            value={profile.full_name}
            onChange={handleProfileChange}
          />
          <input
            className="profile-form__input"
            name="email"
            type="email"
            placeholder="Email"
            value={profile.email}
            onChange={handleProfileChange}
          />
          <input
            className="profile-form__input"
            name="country"
            placeholder="Country"
            value={profile.country}
            onChange={handleProfileChange}
          />
          <textarea
            className="profile-form__textarea"
            name="bio"
            placeholder="Bio"
            value={profile.bio}
            onChange={handleProfileChange}
            rows={4}
          />
          <button type="submit" className="form-submit">
            {profileSaved ? "Saved!" : "Submit"}
          </button>
        </form>
      </section>

    </main>
  );
}

export default SavedCountries;
