export default function OutingPlanCard({ outingPlan }) {
  return (
    <div className="itinerary-card">
      <div className="card-head">
        <span>Suggested Outing Window</span>
        <small>Based on local weather</small>
      </div>
      <div className="outing-plan">
        <strong>{outingPlan.title}</strong>
        <p>{outingPlan.detail}</p>
      </div>
    </div>
  );
}
