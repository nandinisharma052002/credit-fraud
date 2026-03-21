import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell
} from "recharts"

const stats = [
  { label: "AUC-ROC",   value: "0.9739", desc: "Model's ability to distinguish fraud vs legit" },
  { label: "Recall",    value: "88%",    desc: "Of all real fraud cases, model caught this many" },
  { label: "Precision", value: "33%",    desc: "Of flagged transactions, this many were real fraud" },
  { label: "F1 Score",  value: "0.48",   desc: "Balance between precision and recall" },
]

const cmData = [
  { name: "True negative",  value: 56688, fill: "#22c55e",
    desc: "Legit transactions correctly cleared" },
  { name: "False positive", value: 176,   fill: "#f59e0b",
    desc: "Legit transactions wrongly flagged" },
  { name: "False negative", value: 12,    fill: "#ef4444",
    desc: "Fraud transactions missed" },
  { name: "True positive",  value: 86,    fill: "#3b82f6",
    desc: "Fraud transactions correctly caught" },
]

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-6">

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label}
               className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            <p className="text-xs text-gray-400 mt-1">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* Confusion matrix chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-1">
          Confusion matrix breakdown
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          How the model performed on 56,962 test transactions
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={cmData}
                    margin={{ top: 4, right: 20, bottom: 4, left: 20 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(val, _, props) => [val, props.payload.desc]}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {cmData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Plain English summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h2 className="font-semibold text-blue-800 mb-3">
          What these numbers mean in plain English
        </h2>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-blue-700">
            The model reviewed 56,962 transactions and correctly cleared
            56,688 legitimate ones.
          </p>
          <p className="text-sm text-blue-700">
            It caught 86 out of 98 real fraud cases — missing only 12,
            each of which represents a real financial loss.
          </p>
          <p className="text-sm text-blue-700">
            176 legitimate transactions were flagged for review —
            causing friction but no financial harm.
          </p>
          <p className="text-sm text-blue-700">
            The model prioritises catching fraud over avoiding
            false alarms — the right tradeoff for financial security.
          </p>
        </div>
      </div>
    </div>
  )
}