export default function ConverterCard({
  activeMode,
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
    <div className="converter-card">
      <div className="converter-head">
        <div>
          <p className="eyebrow">Temperature Conversion</p>
          <h2>Convert temperature</h2>
        </div>
        <div className="mode-switch">
          {Object.entries(modes).map(([key, item]) => (
            <button
              key={key}
              className={key === mode ? "mode-chip active" : "mode-chip"}
              onClick={() => onModeChange(key)}
              type="button"
            >
              {item.from} → {item.to}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="temperature-input">Temperature Input</label>
        <div className="input-frame">
          <input
            id="temperature-input"
            inputMode="decimal"
            value={inputValue}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder={`Enter a value in °${activeMode.from}`}
          />
          <span className="unit-badge">°{activeMode.from}</span>
        </div>
      </div>

      <div className="preset-row">
        {presets.map((preset) => (
          <button key={preset} type="button" className="preset-chip" onClick={() => onInputChange(preset)}>
            {preset}°{activeMode.from}
          </button>
        ))}
      </div>

      <div className="result-panel">
        <div>
          <p className="result-label">{activeMode.title}</p>
          <h2>{result ? `${formatNumber(Number(result.outputValue))}°${activeMode.to}` : "--"}</h2>
        </div>
        <div className="status-pill">{loading ? "Refreshing" : result?.climateTag || "Standby"}</div>
      </div>

      <div className="formula-bar">
        <span>Formula</span>
        <strong>{result?.formula || "F = C x 9 / 5 + 32"}</strong>
      </div>

      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}
