const riskConfig = {
  HIGH:   { bg: "bg-red-50",    border: "border-red-300",    badge: "bg-red-100 text-red-800",    bar: "bg-red-500",    text: "text-red-700"    },
  MEDIUM: { bg: "bg-yellow-50", border: "border-yellow-300", badge: "bg-yellow-100 text-yellow-800", bar: "bg-yellow-500", text: "text-yellow-700" },
  LOW:    { bg: "bg-green-50",  border: "border-green-300",  badge: "bg-green-100 text-green-800",  bar: "bg-green-500",  text: "text-green-700"  },
}

export default function ResultCard({ result }) {
  const config = riskConfig[result.risk_level] || riskConfig.LOW
  const pct    = Math.round(result.fraud_probability * 100)
  const modelCorrect = (result.is_fraud && result.actualClass === "fraud") ||
                       (!result.is_fraud && result.actualClass === "legit")

  return (
    <div className={`rounded-xl border-2 p-5 ${config.bg} ${config.border}`}>

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-gray-800">Analysis result</h2>
        <span className={`text-xs font-bold px-3 py-1
                          rounded-full ${config.badge}`}>
          {result.risk_level} RISK
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4">{result.scenarioLabel}</p>

      {/* Context from scenario */}
      {result.scenarioContext && (
        <p className="text-xs text-gray-500 bg-white border border-gray-200
                      rounded-lg px-3 py-2 mb-4 italic">
          {result.scenarioContext}
        </p>
      )}

      {/* Probability bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Fraud probability</span>
          <span className={`font-bold ${config.text}`}>{pct}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div className={`h-3 rounded-full transition-all duration-700
                           ${config.bar}`}
               style={{ width: `${pct}%` }}/>
        </div>
      </div>

      {/* Verdict */}
      <div className={`text-center py-3 rounded-lg mb-3 ${config.badge}`}>
        <p className="font-bold text-sm">
          {result.is_fraud
            ? "Transaction flagged for review"
            : "Transaction appears legitimate"}
        </p>
      </div>

      {/* Model accuracy indicator */}
      {result.actualClass && (
        <div className={`flex items-center gap-2 text-xs px-3 py-2
                         rounded-lg border
                         ${modelCorrect
                           ? "bg-green-50 border-green-200 text-green-700"
                           : "bg-red-50 border-red-200 text-red-700"}`}>
          <span className="text-base">{modelCorrect ? "✓" : "✗"}</span>
          <span>
            {modelCorrect
              ? `Model correct — this was a real ${result.actualClass} transaction`
              : `Model incorrect — this was actually a ${result.actualClass} transaction`}
          </span>
        </div>
      )}
    </div>
  )
}