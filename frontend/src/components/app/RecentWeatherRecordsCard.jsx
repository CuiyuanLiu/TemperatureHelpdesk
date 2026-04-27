export default function RecentWeatherRecordsCard({
  records,
  recordsLoading,
  recordsError,
  formatRecordCity,
  onRecordSelect,
}) {
  return (
    <div className="history-card">
      <div className="card-head">
        <span>Recent Weather Records</span>
        <small>{recordsLoading ? "Loading" : "Latest 10 items"}</small>
      </div>
      {recordsError ? <p className="error-text">{recordsError}</p> : null}
      <div className="history-list">
        {records.length ? (
          records.map((item) => (
            <button
              type="button"
              className="history-item history-item-button"
              key={item.id}
              onClick={() => onRecordSelect?.(item)}
            >
              <div>
                <strong>{formatRecordCity(item.city)}</strong>
                <p>{item.tempC || "--"}</p>
              </div>
              <span>{item.humidity || "--"}</span>
            </button>
          ))
        ) : (
          <p className="empty-state">
            {recordsLoading ? "Loading recent records..." : "No recent weather records found."}
          </p>
        )}
      </div>
    </div>
  );
}
