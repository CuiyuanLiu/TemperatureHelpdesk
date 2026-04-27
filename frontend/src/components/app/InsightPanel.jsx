import OutfitInsightCard from "./OutfitInsightCard";
import RecentConversionsCard from "./RecentConversionsCard";
import RecentWeatherRecordsCard from "./RecentWeatherRecordsCard";

export default function InsightPanel({
  outfitInsight,
  records,
  recordsLoading,
  recordsError,
  formatRecordCity,
  history,
  onRecordSelect,
}) {
  return (
    <section className="insight-panel">
      <OutfitInsightCard outfitInsight={outfitInsight} />

      <div className="insight-cluster">
        <RecentWeatherRecordsCard
          records={records}
          recordsLoading={recordsLoading}
          recordsError={recordsError}
          formatRecordCity={formatRecordCity}
          onRecordSelect={onRecordSelect}
        />
        <RecentConversionsCard history={history} />
      </div>
    </section>
  );
}
