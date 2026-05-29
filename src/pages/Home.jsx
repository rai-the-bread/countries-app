import CountryCard from "../components/CountryCard";

// Displays all countries as a grid of CountryCard components
function Home({ countriesData }) {
  return (
    <main className="home">
      <div className="countries-grid">
        {countriesData.map((country) => (
          <CountryCard key={country.cca3} country={country} />
        ))}
      </div>
    </main>
  );
}

export default Home;
