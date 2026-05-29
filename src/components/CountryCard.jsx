// Displays data for a single country: flag, name, population, region, and capital
function CountryCard({ country }) {
  // Format large population numbers with commas (e.g. 1,000,000)
  const formattedPopulation = country.population.toLocaleString();
  const capital = country.capital.length > 0 ? country.capital[0] : "N/A";

  return (
    <div className="country-card">
      <img
        className="country-card__flag"
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
      />
      <div className="country-card__info">
        {/* Always display the common name, not the official name */}
        <h2 className="country-card__name">{country.name.common}</h2>
        <p className="country-card__detail">
          <span className="country-card__label">Population: </span>
          {formattedPopulation}
        </p>
        <p className="country-card__detail">
          <span className="country-card__label">Region: </span>
          {country.region}
        </p>
        <p className="country-card__detail">
          <span className="country-card__label">Capital: </span>
          {capital}
        </p>
      </div>
    </div>
  );
}

export default CountryCard;
