export default function WeatherStatsGrid({ weatherSummary }) {
  return (
    <div className="weather-grid">
      <div className="weather-stat">
        <span>Temperature</span>
        <strong>{weatherSummary?.temperatureC || "--"}</strong>
      </div>
      <div className="weather-stat">
        <span>Temperature (F)</span>
        <strong>{weatherSummary?.temperatureF || "--"}</strong>
      </div>
      <div className="weather-stat">
        <span>Current</span>
        <strong>{weatherSummary?.currentTemp || "--"}</strong>
      </div>
      <div className="weather-stat">
        <span>Feels Like</span>
        <strong>{weatherSummary?.apparentTemp || "--"}</strong>
      </div>
      <div className="weather-stat">
        <span>Humidity</span>
        <strong>{weatherSummary?.humidity || "--"}</strong>
      </div>
      <div className="weather-stat">
        <span>Wind</span>
        <strong>{weatherSummary?.wind || "--"}</strong>
      </div>
    </div>
  );
}
