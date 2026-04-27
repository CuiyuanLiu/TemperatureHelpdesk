export default function RecentConversionsCard({ history }) {
  return (
    <div className="history-card">
      <div className="card-head">
        <span>Recent Conversions</span>
        <small>Latest values</small>
      </div>
      <div className="history-list">
        {history.length ? (
          history.map((item) => (
            <div className="history-item" key={item.id}>
              <div>
                <strong>{item.output}</strong>
                <p>{item.input}</p>
              </div>
              <span>{item.tag}</span>
            </div>
          ))
        ) : (
          <p className="empty-state">Your latest conversions will appear here.</p>
        )}
      </div>
    </div>
  );
}
