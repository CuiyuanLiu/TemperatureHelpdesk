export default function WeatherStageHeader({
  weatherSummary,
  locationLabel,
  locationStatus,
  onLocateMe,
  onSaveSnapshot,
  saveLoading,
  saveFeedback,
}) {
  return (
    <div className="weather-stage-header">
      <div className="weather-stage-copy">
        <p className="eyebrow">Weather Atlas</p>
        <h2>Pick a point. Read the day.</h2>
        <p>See live weather and a simple outing plan for the selected location.</p>
        <div className="weather-stage-actions">
          <button type="button" className="locate-button" onClick={onLocateMe}>
            Use My Location
          </button>
          <button
            type="button"
            className="save-button"
            onClick={onSaveSnapshot}
            disabled={saveLoading || !weatherSummary}
          >
            {saveLoading ? "Saving..." : "Save Snapshot"}
          </button>
        </div>
        {saveFeedback ? <p className="save-feedback">{saveFeedback}</p> : null}
      </div>
      <div className="weather-stage-summary">
        <div className="weather-summary-card">
          <span>Current Air</span>
          <strong>{weatherSummary?.currentTemp || "--"}</strong>
        </div>
        <div className="weather-summary-card">
          <span>Location</span>
          <strong>{locationLabel || locationStatus}</strong>
        </div>
      </div>
    </div>
  );
}
