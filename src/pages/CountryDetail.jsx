import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import localData from "../../localData.js";

const API_URL = import.meta.env.VITE_API_URL || "";

// Shows detailed info for one country and tracks how many times it's been viewed
function CountryDetail() {
  const { cca3 } = useParams();
  const navigate = useNavigate();
  const [viewCount, setViewCount] = useState(null);

  // Find the country in local data by its 3-letter code
  const country = localData.find((c) => c.cca3 === cca3);

  useEffect(() => {
    if (!country) return;

    // Increment view count on every visit, then display the updated count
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

  if (!country) {
    return (
      <main className="country-detail">
        <p>Country not found.</p>
        <button onClick={() => navigate("/")}>Back to Home</button>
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
          <p className="country-detail__row">
            <span className="country-detail__label">Official Name: </span>
            {country.name.official}
          </p>
          <p className="country-detail__row">
            <span className="country-detail__label">Population: </span>
            {country.population.toLocaleString()}
          </p>
          <p className="country-detail__row">
            <span className="country-detail__label">Region: </span>
            {country.region}
          </p>
          <p className="country-detail__row">
            <span className="country-detail__label">Capital: </span>
            {capital}
          </p>
          {viewCount !== null && (
            <p className="country-detail__views">
              👁 Viewed {viewCount} {viewCount === 1 ? "time" : "times"}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default CountryDetail;
