import { useState } from "react"
import ScenarioPicker from "./components/ScenarioPicker"
import TransactionForm from "./components/TransactionForm"
import ResultCard from "./components/ResultCard"
import ShapChart from "./components/ShapChart"
import Dashboard from "./components/Dashboard"
import CompareView from "./components/CompareView"

const MAIN_TABS = ["Check Transaction", "Model Dashboard", "Compare"]
const SUB_TABS  = ["Real examples", "Explore (approximation)"]

export default function App() {
  const [activeTab,    setActiveTab]    = useState(0)
  const [activeSubTab, setActiveSubTab] = useState(0)
  const [result,       setResult]       = useState(null)
  const [loading,      setLoading]      = useState(false)

  return (
    <div className="h-screen flex flex-col bg-gray-50 text-gray-900 overflow-hidden">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold">Fraud Detection System</h1>
            <p className="text-xs text-gray-500">
              XGBoost · AUC-ROC 0.97 · Real-time SHAP explanations
            </p>
          </div>
          <span className="text-xs bg-green-100 text-green-800
                           px-3 py-1 rounded-full font-medium">
            Model Online
          </span>
        </div>
      </header>

      {/* Main tabs */}
      <div className="bg-white border-b border-gray-200 px-6 shrink-0">
        <div className="flex gap-1">
          {MAIN_TABS.map((tab, i) => (
            <button key={i} onClick={() => setActiveTab(i)}
              className={`px-5 py-3 text-sm font-medium border-b-2
                          transition-all
                          ${activeTab === i
                            ? "border-blue-600 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                          }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Body — fills remaining height */}
      <div className="flex-1 overflow-hidden px-6 py-4">

        {/* CHECK TRANSACTION */}
        {activeTab === 0 && (
          <div className="h-full flex flex-col gap-3">

            {/* Sub tabs + disclaimer row */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex gap-1">
                {SUB_TABS.map((tab, i) => (
                  <button key={i}
                    onClick={() => { setActiveSubTab(i); setResult(null) }}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium
                                transition-all border
                                ${activeSubTab === i
                                  ? "bg-gray-800 text-white border-gray-800"
                                  : "bg-white text-gray-500 border-gray-300 hover:border-gray-500"
                                }`}>
                    {tab}
                  </button>
                ))}
              </div>
              {activeSubTab === 1 && (
                <p className="text-xs text-amber-700 bg-amber-50 border
                               border-amber-200 rounded-full px-3 py-1">
                  Approximation mode — results are directional, not precise.
                  Use Real examples for accurate predictions.
                </p>
              )}
            </div>

            {/* Two column layout — fills height */}
            <div className="flex-1 grid grid-cols-2 gap-4 overflow-hidden">

              {/* Left — picker or form, scrollable internally */}
              <div className="overflow-y-auto pr-1">
                {activeSubTab === 0
                  ? <ScenarioPicker
                      onResult={setResult}
                      setLoading={setLoading}/>
                  : <TransactionForm
                      onResult={setResult}
                      setLoading={setLoading}/>
                }
              </div>

              {/* Right — results */}
              <div className="overflow-y-auto pl-1">
                {loading && (
                  <div className="flex items-center justify-center h-full">
                    <div className="w-10 h-10 border-4 border-blue-500
                                    border-t-transparent rounded-full animate-spin"/>
                  </div>
                )}
                {!result && !loading && (
                  <div className="flex flex-col items-center justify-center
                                  h-full text-center text-gray-400">
                    <div className="w-16 h-16 rounded-full bg-gray-100
                                    flex items-center justify-center mb-3">
                      <svg width="28" height="28" viewBox="0 0 24 24"
                           fill="none" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="11" cy="11" r="8"/>
                        <path d="m21 21-4.35-4.35"/>
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-gray-500">
                      No transaction selected
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Select a transaction on the left to see the analysis
                    </p>
                  </div>
                )}
                {result && !loading && (
                  <div className="flex flex-col gap-4">
                    <ResultCard result={result}/>
                    <ShapChart topFactors={result.top_factors}/>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MODEL DASHBOARD */}
        {activeTab === 1 && (
          <div className="h-full overflow-y-auto">
            <Dashboard/>
          </div>
        )}

        {/* COMPARE */}
        {activeTab === 2 && (
          <div className="h-full overflow-y-auto">
            <CompareView/>
          </div>
        )}
      </div>
    </div>
  )
}