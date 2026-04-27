import ConverterCard from "./ConverterCard";

export default function HeroPanel({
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
}) {
  return (
    <section className="hero-panel">
      <p className="eyebrow">Climate View</p>
      <h2>Celsius-Farenhelt Converter</h2>
      <p className="hero-copy">
        Read the weather fast.<br/>
        Convert temperature instantly.<br/>
        Plan the day with more confidence.
      </p>
      <div className="hero-metrics">
        <div className="hero-metric">
          <span>Current Place</span>
          <strong>{currentPlace}</strong>
        </div>
        <div className="hero-metric">
          <span>Selected Scale</span>
          <strong>{activeMode.from} to {activeMode.to}</strong>
        </div>
        <div className="hero-metric">
          <span>Local Air</span>
          <strong>{formatTemperaturePair(climateCelsius)}</strong>
        </div>
      </div>

      <ConverterCard
        activeMode={activeMode}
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
    </section>
  );
}
