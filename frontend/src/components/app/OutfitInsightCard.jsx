export default function OutfitInsightCard({ outfitInsight }) {
  return (
    <div className="insight-card spotlight-card">
      <p className="eyebrow">What to Wear</p>
      <h3>{outfitInsight.title}</h3>
      <p>{outfitInsight.advice}</p>
    </div>
  );
}
