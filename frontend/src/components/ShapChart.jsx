import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell, ResponsiveContainer
} from "recharts"
import featureLabels from "../featureLabels"

export default function ShapChart({ topFactors }) {
  const data = topFactors.map(f => ({
    name: featureLabels[f.feature] || f.feature,
    impact: parseFloat(f.impact.toFixed(3)),
    raw: f.feature
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="font-semibold text-gray-800 mb-1">
        Why this decision was made
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Red bars increased fraud risk. Blue bars reduced it.
      </p>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 10, right: 30, top: 4, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11 }}
            tickFormatter={v => v.toFixed(1)}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11 }}
            width={145}
          />
          <Tooltip
            formatter={(val, _, props) => [
              `Impact: ${val}`,
              props.payload.raw
            ]}
          />
          <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.impact > 0 ? "#ef4444" : "#3b82f6"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="flex gap-4 mt-3 justify-center">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <div className="w-3 h-3 rounded-sm bg-red-500"/>
          Increased fraud risk
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <div className="w-3 h-3 rounded-sm bg-blue-500"/>
          Reduced fraud risk
        </div>
      </div>
    </div>
  )
}