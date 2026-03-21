import { useState } from "react"
import axios from "axios"
import ShapChart from "./ShapChart"

const API = "http://localhost:8000"

const PRESETS = [
  {
    label: "Late night ATM",
    description: "Large withdrawal, 2am, unknown location",
    features: [-2.31, 1.95, -1.61, 3.99, -0.52, -1.43,
               -2.83, -0.09, -0.45, 1.11, -2.83, -2.60,
               -0.39, -1.14, -2.56, 1.03, -0.77, 0.90,
               -0.18, -0.46, -0.46, -0.18, -0.06, -0.25,
               -0.43, -0.29, 0.04, 0.01, 0.39]
  },
  {
    label: "Morning grocery",
    description: "Supermarket, home city, usual amount",
    features: [-1.36, -0.07, 2.54, 1.38, -0.34, 0.46,
                0.24, 0.10, 0.36, 0.09, -0.55, -0.62,
               -0.99, -0.31, 1.47, -0.47, 0.21, 0.03,
                0.40, 0.25, -0.02, 0.28, -0.11, 0.07,
                0.13, -0.19, 0.13, -0.02, 0.15]
  },
  {
    label: "Online new merchant",
    description: "Evening purchase, first-time merchant",
    features: [-1.10, 0.52, 1.20, 0.88, -0.24, 0.30,
                0.14, 0.05, 0.20, 0.04, -0.30, -0.40,
               -0.60, -0.20, 0.80, -0.25, 0.10, 0.02,
                0.20, 0.15, -0.01, 0.14, -0.06, 0.04,
                0.07, -0.10, 0.07, -0.01, 0.25]
  },
  {
    label: "Overseas hotel",
    description: "Foreign currency, new country",
    features: [-0.85, 1.20, -0.75, 2.10, -0.40, -0.80,
               -1.50, -0.05, -0.25, 0.60, -1.40, -1.20,
               -0.20, -0.60, -1.30, 0.50, -0.40, 0.45,
               -0.10, -0.25, -0.25, -0.10, -0.03, -0.13,
               -0.22, -0.15, 0.02, 0.01, 0.75]
  }
]

const riskBadge = {
  HIGH:   "bg-red-100 text-red-800",
  MEDIUM: "bg-yellow-100 text-yellow-800",
  LOW:    "bg-green-100 text-green-800"
}

function Slot({ slot, result, loading, onSelect }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <p className="text-xs text-gray-500 mb-2 font-medium">
          Select transaction
        </p>
        <div className="flex flex-col gap-2">
          {PRESETS.map((p, i) => (
            <button
              key={i}
              onClick={() => onSelect(p)}
              className={`text-left px-3 py-2 rounded-lg text-sm
                          border transition-all
                          ${slot?.label === p.label
                            ? "border-blue-400 bg-blue-50 text-blue-800"
                            : "border-gray-200 hover:border-gray-300 text-gray-700"
                          }`}
            >
              <span className="font-medium">{p.label}</span>
              <span className="text-xs text-gray-400 block">
                {p.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 border-4 border-blue-500
                          border-t-transparent rounded-full animate-spin"/>
        </div>
      )}

      {result && !loading && (
        <div className="flex flex-col gap-3">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                {result.scenarioLabel}
              </span>
              <span className={`text-xs font-bold px-2 py-1 
                                rounded-full ${riskBadge[result.risk_level]}`}>
                {result.risk_level}
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mb-1">
              <div
                className={`h-2 rounded-full transition-all duration-700
                  ${result.risk_level === "HIGH" ? "bg-red-500"
                  : result.risk_level === "MEDIUM" ? "bg-yellow-500"
                  : "bg-green-500"}`}
                style={{
                  width: `${Math.round(result.fraud_probability * 100)}%`
                }}
              />
            </div>
            <p className="text-xs text-gray-500 text-right">
              {Math.round(result.fraud_probability * 100)}% fraud probability
            </p>
          </div>
          <ShapChart topFactors={result.top_factors} />
        </div>
      )}
    </div>
  )
}

export default function CompareView() {
  const [slotA, setSlotA] = useState(null)
  const [slotB, setSlotB] = useState(null)
  const [resultA, setResultA] = useState(null)
  const [resultB, setResultB] = useState(null)
  const [loadingA, setLoadingA] = useState(false)
  const [loadingB, setLoadingB] = useState(false)

  async function handleSelect(preset, slot) {
    const setLoading = slot === "A" ? setLoadingA : setLoadingB
    const setResult  = slot === "A" ? setResultA  : setResultB
    const setSlot    = slot === "A" ? setSlotA    : setSlotB

    setSlot(preset)
    setLoading(true)
    setResult(null)

    try {
      const { data } = await axios.post(`${API}/predict`, {
        features: preset.features
      })
      setResult({ ...data, scenarioLabel: preset.label })
    } catch (e) {
      console.error("Prediction failed", e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-blue-50 border border-blue-200
                      rounded-xl p-4 text-sm text-blue-700">
        Select a different transaction in each column to compare
        how the model reasons about each one differently.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Slot
          slot={slotA}
          result={resultA}
          loading={loadingA}
          onSelect={p => handleSelect(p, "A")}
        />
        <Slot
          slot={slotB}
          result={resultB}
          loading={loadingB}
          onSelect={p => handleSelect(p, "B")}
        />
      </div>
    </div>
  )
}