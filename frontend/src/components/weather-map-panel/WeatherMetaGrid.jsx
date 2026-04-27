import { formatCoordinate } from "./weatherMapPanelUtils";

export default function WeatherMetaGrid({ coordinates, weatherSummary, weatherLoading, locationStatus }) {
  return (
    <div className="weather-meta weather-stage-grid">
      <div className="weather-meta-row">
        <span>Selected Point</span>
        <strong>
          {formatCoordinate(coordinates.lat)}, {formatCoordinate(coordinates.lon)}
        </strong>
      </div>
      <div className="weather-meta-row">
        <span>Selected At</span>
        <strong>{weatherSummary?.selectedAt || "--"}</strong>
      </div>
    </div>
  );
}
