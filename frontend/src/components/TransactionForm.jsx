import { useState } from "react"
import axios from "axios"

const API = "http://localhost:8000"

const fieldConfig = {
  amount: {
    label: "Transaction amount",
    hint: "How much was charged?",
    type: "number",
    placeholder: "e.g. 142.50",
    prefix: "$"
  }
}

const OPTIONS = {
  time_of_day: [
    { value: "morning",   label: "Morning",   desc: "6am – 12pm" },
    { value: "afternoon", label: "Afternoon", desc: "12pm – 8pm" },
    { value: "night",     label: "Night",     desc: "8pm – 6am"  },
  ],
  merchant: [
    { value: "grocery", label: "Grocery store", desc: "Supermarket or food store" },
    { value: "atm",     label: "ATM / Cash",    desc: "Cash withdrawal"           },
    { value: "online",  label: "Online",        desc: "E-commerce or subscription" },
    { value: "travel",  label: "Travel",        desc: "Hotel, airline, foreign"    },
  ]
}

function OptionGroup({ label, hint, options, value, onChange }) {
  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-1">{label}</p>
      <p className="text-xs text-gray-400 mb-2">{hint}</p>
      <div className="grid grid-cols-2 gap-2">
        {options.map(o => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`text-left px-3 py-2 rounded-lg border text-sm
                        transition-all
                        ${value === o.value
                          ? "border-blue-500 bg-blue-50 text-blue-800"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
          >
            <span className="font-medium block">{o.label}</span>
            <span className="text-xs text-gray-400">{o.desc}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Toggle({ label, hint, value, onChange }) {
  return (
    <div className="flex items-center justify-between
                    bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-400">{hint}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-colors
                    ${value ? "bg-blue-500" : "bg-gray-300"}`}
      >
        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full
                          shadow transition-transform
                          ${value ? "translate-x-6" : "translate-x-1"}`}
        />
      </button>
    </div>
  )
}

export default function TransactionForm({ onResult, setLoading }) {
  const [form, setForm] = useState({
    amount:        "",
    time_of_day:   "morning",
    merchant:      "grocery",
    location_match: true,
    card_present:   true,
    new_merchant:   false,
  })
  const [error, setError] = useState("")

  async function handleSubmit() {
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setError("Please enter a valid transaction amount")
      return
    }
    setError("")
    setLoading(true)
    onResult(null)
    try {
      const { data } = await axios.post(`${API}/predict-human`, {
        ...form,
        amount: parseFloat(form.amount)
      })
      onResult(data)
    } catch (e) {
      setError("Could not reach the model. Is FastAPI running?")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5
                    flex flex-col gap-5">
      <div>
        <h2 className="font-semibold text-gray-800">Analyse a transaction</h2>
        <p className="text-sm text-gray-500 mt-1">
          Fill in the transaction details below. The model will assess
          the fraud risk and explain its reasoning.
        </p>
      </div>

      {/* Amount */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-1">
          Transaction amount
        </p>
        <p className="text-xs text-gray-400 mb-2">
          How much was charged on this transaction?
        </p>
        <div className="flex items-center border border-gray-300
                        rounded-lg overflow-hidden focus-within:border-blue-500
                        transition-colors">
          <span className="px-3 py-2 bg-gray-50 text-gray-500
                           border-r border-gray-300 text-sm">$</span>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="e.g. 142.50"
            value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })}
            className="flex-1 px-3 py-2 text-sm outline-none bg-white"
          />
        </div>
      </div>

      {/* Time of day */}
      <OptionGroup
        label="Time of day"
        hint="When did this transaction occur?"
        options={OPTIONS.time_of_day}
        value={form.time_of_day}
        onChange={v => setForm({ ...form, time_of_day: v })}
      />

      {/* Merchant category */}
      <OptionGroup
        label="Merchant type"
        hint="What kind of merchant processed this transaction?"
        options={OPTIONS.merchant}
        value={form.merchant}
        onChange={v => setForm({ ...form, merchant: v })}
      />

      {/* Toggles */}
      <div className="flex flex-col gap-3">
        <Toggle
          label="Location matches usual area"
          hint="Is this transaction in the cardholder's usual city or region?"
          value={form.location_match}
          onChange={v => setForm({ ...form, location_match: v })}
        />
        <Toggle
          label="Card physically present"
          hint="Was the card swiped/tapped, or was this an online transaction?"
          value={form.card_present}
          onChange={v => setForm({ ...form, card_present: v })}
        />
        <Toggle
          label="First time with this merchant"
          hint="Has the cardholder used this merchant before?"
          value={form.new_merchant}
          onChange={v => setForm({ ...form, new_merchant: v })}
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50
                      border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        onClick={handleSubmit}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700
                   text-white font-medium rounded-lg text-sm
                   transition-colors"
      >
        Analyse transaction
      </button>
    </div>
  )
}