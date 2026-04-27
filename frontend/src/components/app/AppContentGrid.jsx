import HeroPanel from "./HeroPanel";
import InsightPanel from "./InsightPanel";

export default function AppContentGrid(props) {
  const {
    currentPlace,
    activeMode,
    climateCelsius,
    formatTemperaturePair,
    mode,
    modes,
    presets,
    inputValue,
    onInputChange,
    onModeChange,
    result,
    loading,
    error,
    formatNumber,
    outfitInsight,
    records,
    recordsLoading,
    recordsError,
    formatRecordCity,
    history,
    onRecordSelect,
  } = props;

  return (
    <section className="content-grid">
      <HeroPanel
        currentPlace={currentPlace}
        activeMode={activeMode}
        climateCelsius={climateCelsius}
        formatTemperaturePair={formatTemperaturePair}
        mode={mode}
        modes={modes}
        presets={presets}
        inputValue={inputValue}
        onInputChange={onInputChange}
        onModeChange={onModeChange}
        result={result}
        loading={loading}
        error={error}
        formatNumber={formatNumber}
      />
      <InsightPanel
        outfitInsight={outfitInsight}
        records={records}
        recordsLoading={recordsLoading}
        recordsError={recordsError}
        formatRecordCity={formatRecordCity}
        history={history}
        onRecordSelect={onRecordSelect}
      />
    </section>
  );
}
