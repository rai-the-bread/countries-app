import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import localData from "../../localData.js";

const API_URL = import.meta.env.VITE_API_URL || "";

function CountryDetail() {
  const { cca3 } = useParams();
  const navigate = useNavigate();
  const [viewCount, setViewCount] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const country = localData.find((c) => c.cca3 === cca3);

  useEffect(() => {
    if (!country) return;

    // Increment and display view count each time this page is visited
    async function trackView() {
      try {
        const res = await fetch(`${API_URL}/api/countries/${cca3}/views`, {
          method: "POST",
        });
        const data = await res.json();
        setViewCount(data.view_count);
      } catch (err) {
        console.error("Failed to track view:", err);
      }
    }

    trackView();
  }, [cca3]);

  async function handleSave() {
    setSaving(true);
    try {
      await fetch(`${API_URL}/api/saved-countries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: country.name.common,
          capital: country.capital[0] || "",
          population: country.population,
          region: country.region,
          flag_url: country.flags.png,
          cca3: country.cca3,
        }),
      });
      setSaved(true);
    } catch (err) {
      console.error("Failed to save country:", err);
    } finally {
      setSaving(false);
    }
  }

  // Look up a border country's common name from localData, fallback to the code
  function getBorderName(borderCode) {
    const found = localData.find((c) => c.cca3 === borderCode);
    return found ? found.name.common : borderCode;
  }

  // Only navigate if the border country exists in our dataset
  function handleBorderClick(borderCode) {
    const found = localData.find((c) => c.cca3 === borderCode);
    if (found) navigate(`/country/${borderCode}`);
  }

  if (!country) {
    return (
      <main className="country-detail">
        <p>Country not found.</p>
        <button className="back-button" onClick={() => navigate("/")}>Back to Home</button>
      </main>
    );
  }

  const capital = country.capital.length > 0 ? country.capital[0] : "N/A";

  return (
    <main className="country-detail">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="country-detail__content">
        <img
          className="country-detail__flag"
          src={country.flags.png}
          alt={country.flags.alt || `Flag of ${country.name.common}`}
        />

        <div className="country-detail__info">
          <h1 className="country-detail__name">{country.name.common}</h1>

          {/* Save button */}
          <button
            className={`save-button ${saved ? "save-button--saved" : ""}`}
            onClick={handleSave}
            disabled={saving || saved}
          >
            {saved ? "Saved!" : saving ? "Saving..." : "Save"}
          </button>

          <p className="country-detail__row">
            <span className="country-detail__label">Population: </span>
            {country.population.toLocaleString()}
          </p>
          <p className="country-detail__row">
            <span className="country-detail__label">Capital: </span>
            {capital}
          </p>
          <p className="country-detail__row">
            <span className="country-detail__label">Region: </span>
            {country.region}
          </p>
          {viewCount !== null && (
            <p className="country-detail__row">
              <span className="country-detail__label">Viewed: </span>
              {viewCount} {viewCount === 1 ? "time" : "times"}
            </p>
          )}

          {/* Bordering countries */}
          {country.borders && country.borders.length > 0 && (
            <div className="country-detail__borders">
              <p className="country-detail__label">Bordering countries:</p>
              <div className="borders-list">
                {country.borders.map((borderCode) => {
                  const inDataset = localData.find((c) => c.cca3 === borderCode);
                  return (
                    <button
                      key={borderCode}
                      className={`border-button ${!inDataset ? "border-button--disabled" : ""}`}
                      onClick={() => handleBorderClick(borderCode)}
                      disabled={!inDataset}
                    >
                      {getBorderName(borderCode)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default CountryDetail;
