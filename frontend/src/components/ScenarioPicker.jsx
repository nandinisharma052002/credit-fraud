import { useState, useEffect } from "react"
import axios from "axios"
import featureLabels from "../featureLabels"

const API = "http://localhost:8000"

const RISK_STYLES = {
  fraud: { card: "border-red-200 bg-red-50",   badge: "bg-red-100 text-red-700",   section: "text-red-600"   },
  legit: { card: "border-green-200 bg-green-50", badge: "bg-green-100 text-green-700", section: "text-green-600" },
}

// Min/max range observed across the 6 scenarios — used to normalise bars
const FEATURE_RANGE = { min: -37.35, max: 27.20 }

function normalise(val) {
  const range = FEATURE_RANGE.max - FEATURE_RANGE.min
  return ((val - FEATURE_RANGE.min) / range) * 100
}

function FeatureBar({ name, value }) {
  const pct      = normalise(value)
  const center   = normalise(0)          // where zero sits on the bar
  const isPos    = value >= 0
  const barLeft  = isPos ? center : pct
  const barWidth = Math.abs(pct - center)
  const label    = featureLabels[name] || name

  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className="text-xs text-gray-500 w-36 shrink-0 truncate"
            title={label}>
        {label}
      </span>
      <div className="flex-1 relative h-4 bg-gray-100 rounded-full overflow-hidden">
        {/* Zero line */}
        <div className="absolute top-0 bottom-0 w-px bg-gray-300"
             style={{ left: `${center}%` }}/>
        {/* Value bar */}
        <div className={`absolute top-1 bottom-1 rounded-full
                         ${isPos ? "bg-red-400" : "bg-blue-400"}`}
             style={{ left: `${barLeft}%`, width: `${barWidth}%` }}/>
      </div>
      <span className={`text-xs font-mono w-12 text-right shrink-0
                        ${isPos ? "text-red-600" : "text-blue-600"}`}>
        {value.toFixed(2)}
      </span>
    </div>
  )
}

function ScenarioCard({ scenario, selected, onSelect }) {
  const [expanded, setExpanded] = useState(false)
  const style = RISK_STYLES[scenario.actual]

  // Show top 5 most extreme features
  const topFeatures = scenario.features
    .map((val, i) => ({ name: i < 28 ? `V${i + 1}` : "Amount", value: val }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 5)

  return (
    <div className={`rounded-lg border-2 transition-all
                     ${style.card}
                     ${selected ? "ring-2 ring-blue-400 ring-offset-1" : ""}`}>

      {/* Main row — clickable to select */}
      <button
        className="w-full text-left p-4"
        onClick={() => onSelect(scenario)}
      >
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="font-medium text-gray-800 text-sm">
            {scenario.label}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                            shrink-0 ${style.badge}`}>
            {scenario.actual.toUpperCase()}
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-2">{scenario.description}</p>
        <div className="flex flex-wrap gap-1">
          {scenario.tags.map(tag => (
            <span key={tag}
                  className="text-xs bg-white border border-gray-200
                             text-gray-500 px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </button>

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-2
                   border-t border-white/60 text-xs text-gray-500
                   hover:text-gray-700 transition-colors"
      >
        <span>
          {expanded ? "Hide" : "Show"} top 5 feature values
        </span>
        <span className={`transition-transform ${expanded ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {/* Feature bars */}
      {expanded && (
        <div className="px-4 pb-4 flex flex-col gap-0.5">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <div className="w-2 h-2 rounded-full bg-red-400"/>
              Increases fraud risk
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <div className="w-2 h-2 rounded-full bg-blue-400"/>
              Reduces fraud risk
            </div>
          </div>
          {topFeatures.map(f => (
            <FeatureBar key={f.name} name={f.name} value={f.value}/>
          ))}
          <p className="text-xs text-gray-400 mt-2 italic">
            These are the 5 features with the largest absolute values.
            Bar direction shows positive (red) vs negative (blue) values.
          </p>
        </div>
      )}
    </div>
  )
}

export default function ScenarioPicker({ onResult, setLoading }) {
  const [scenarios,   setScenarios]   = useState([])
  const [selected,    setSelected]    = useState(null)
  const [fetchError,  setFetchError]  = useState("")

  useEffect(() => {
    axios.get(`${API}/scenarios`)
      .then(r  => setScenarios(r.data))
      .catch(() => setFetchError("Could not load scenarios. Is FastAPI running?"))
  }, [])

  async function handleSelect(scenario) {
    setSelected(scenario.id)
    setLoading(true)
    onResult(null)
    try {
      const { data } = await axios.post(`${API}/predict`, {
        features: scenario.features
      })
      onResult({
        ...data,
        scenarioLabel:   scenario.label,
        scenarioContext: scenario.context,
        scenarioTags:    scenario.tags,
        actualClass:     scenario.actual
      })
    } catch {
      setFetchError("Prediction failed. Is FastAPI running?")
    } finally {
      setLoading(false)
    }
  }

  if (fetchError) return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4
                    text-sm text-red-700">
      {fetchError}
    </div>
  )

  const fraudScenarios = scenarios.filter(s => s.actual === "fraud")
  const legitScenarios = scenarios.filter(s => s.actual === "legit")

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h2 className="font-semibold text-gray-800 mb-1">
        Real transaction examples
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Click a transaction to analyse it. Expand any card to see
        how its feature values compare — these are the exact numbers
        the model receives.
      </p>

      <p className="text-xs font-semibold text-red-600 uppercase
                    tracking-wide mb-2">
        Flagged transactions
      </p>
      <div className="flex flex-col gap-2 mb-4">
        {fraudScenarios.map(s => (
          <ScenarioCard
            key={s.id}
            scenario={s}
            selected={selected === s.id}
            onSelect={handleSelect}
          />
        ))}
      </div>

      <p className="text-xs font-semibold text-green-600 uppercase
                    tracking-wide mb-2">
        Legitimate transactions
      </p>
      <div className="flex flex-col gap-2">
        {legitScenarios.map(s => (
          <ScenarioCard
            key={s.id}
            scenario={s}
            selected={selected === s.id}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </div>
  )
}