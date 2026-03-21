from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np
import shap
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(title="Fraud Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model and explainer
model = joblib.load("models/fraud_model.pkl")
scaler = joblib.load("models/scaler.pkl")
explainer = joblib.load("models/shap_explainer.pkl")

class Transaction(BaseModel):
    features: list[float]  # 29 feature values (V1-V28 + scaled Amount)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict-human")
def predict_human(input: dict):
    import numpy as np

    amount      = float(input.get("amount", 100))
    time_of_day = input.get("time_of_day", "morning")   # morning/afternoon/night
    merchant    = input.get("merchant", "grocery")       # grocery/atm/online/travel
    location    = input.get("location_match", True)      # True/False
    card        = input.get("card_present", True)        # True/False
    new_merchant= input.get("new_merchant", False)       # True/False

    # Scale amount the same way training data was scaled
    # Mean=88.35, Std=250.12 from the original dataset
    scaled_amount = (amount - 88.35) / 250.12

    # Map human inputs to feature array
    # These mappings are domain-informed approximations
    time_map     = {"morning": 0.5,    "afternoon": 0.0, "night": -2.5}
    merchant_map = {"grocery": 0.8,    "atm": -1.5,      "online": -0.5, "travel": 0.3}
    location_val = 1.2  if location    else -3.2
    card_val     = 0.8  if card        else -1.2
    new_merch_val= -0.6 if new_merchant else 0.4

    t  = time_map[time_of_day]
    m  = merchant_map[merchant]

    # Build feature vector — 29 features
    features = [
         0.0,           # V1  — transaction velocity (neutral)
         m * 0.6,       # V2  — merchant pattern
         t * 0.4,       # V3  — spending behaviour by time
         card_val,      # V4  — amount consistency
         0.0,           # V5  — device fingerprint (unknown)
         m * 0.3,       # V6  — network pattern
         t,             # V7  — time pattern
         new_merch_val, # V8  — category match
         0.0,           # V9  — frequency score
         card_val * 0.5,# V10 — channel behaviour
         t * 0.8,       # V11 — time of day pattern
         location_val * 0.4,  # V12 — merchant trust score
         0.0,           # V13 — session behaviour
         location_val,  # V14 — location anomaly (strongest signal)
         location_val * 0.3,  # V15 — billing match
         card_val * 0.4,      # V16 — card usage pattern
         t * 0.5,       # V17 — transaction sequence
         0.0,           # V18 — auth pattern
         new_merch_val * 0.3, # V19 — decline history
         0.0,           # V20 — card age factor
         m * 0.2,       # V21 — spend category
         location_val * 0.2,  # V22 — geo velocity
         0.0,           # V23 — device trust
         0.0,           # V24 — network trust
         new_merch_val * 0.4, # V25 — merchant history
         0.0,           # V26 — chargeback risk
         0.0,           # V27 — account age
         0.0,           # V28 — recent activity
         scaled_amount  # Amount — scaled
    ]

    X = np.array(features).reshape(1, -1)
    prob = model.predict_proba(X)[0][1]
    shap_vals = explainer.shap_values(X)[0]

    feature_names = [f"V{i}" for i in range(1, 29)] + ["Amount"]
    top_features = sorted(
        zip(feature_names, shap_vals),
        key=lambda x: abs(x[1]),
        reverse=True
    )[:5]

    return {
        "fraud_probability": round(float(prob), 4),
        "is_fraud": bool(prob > 0.5),
        "risk_level": "HIGH" if prob > 0.7 else "MEDIUM" if prob > 0.3 else "LOW",
        "top_factors": [
            {"feature": f, "impact": round(float(v), 4)}
            for f, v in top_features
        ],
        "human_inputs": input
    }

@app.get("/scenarios")
def scenarios():
    return [
        {
            "id": 1,
            "label": "Suspicious late night withdrawal",
            "description": "Multiple anomalous patterns detected — unusual merchant, location mismatch, abnormal transaction sequence",
            "context": "This transaction triggered 4 simultaneous risk signals in the fraud detection system.",
            "tags": ["High amount", "Location mismatch", "Unusual time", "New merchant"],
            "actual": "fraud",
            "features": [-1.27, 2.46, -2.85, 2.32, -1.37, -0.95, -3.07, 1.17,
                         -2.27, -4.88, 2.26, -4.69, 0.65, -6.17, 0.59, -4.85,
                         -6.54, -3.12, 1.72, 0.56, 0.65, 0.08, -0.22, -0.52,
                          0.22, 0.76, 0.63, 0.25, -0.35]
        },
        {
            "id": 2,
            "label": "Overseas card cloning attempt",
            "description": "Extreme velocity anomaly — card used in foreign country seconds after domestic transaction",
            "context": "V features show extreme outliers across 6 dimensions, indicating possible card cloning.",
            "tags": ["Foreign transaction", "Velocity spike", "Card cloning pattern"],
            "actual": "fraud",
            "features": [-13.19, 12.79, -9.91, 3.32, -4.80, 5.76, -18.75, -37.35,
                          -0.39, -5.05, 4.41, -4.61, -1.91, -9.07, -0.23, -6.21,
                          -6.25, -3.15,  0.05, -3.49, 27.20, -8.89,  5.30, -0.64,
                           0.26, -0.11,  1.27,  0.94, -0.35]
        },
        {
            "id": 3,
            "label": "Stolen card online purchase",
            "description": "Card not present, multiple failed auth attempts before success, shipping address mismatch",
            "context": "Classic card-not-present fraud pattern with high confidence from 5 correlated signals.",
            "tags": ["Card not present", "Auth anomaly", "Address mismatch"],
            "actual": "fraud",
            "features": [-2.87, 2.35, -4.05, 3.98, -3.46, -1.28, -4.47, 1.22,
                         -2.31, -5.52, 3.05, -7.13, 0.01, -7.50, -0.25, -7.57,
                        -12.22, -4.90, 2.52, 0.27, 1.05, 0.48, 0.40, 0.28,
                         -0.51, -0.37, 0.62, 0.80, 0.14]
        },
        {
            "id": 4,
            "label": "Regular grocery purchase",
            "description": "Weekday morning supermarket visit, home city, amount consistent with spending history",
            "context": "All risk signals are within normal range. Transaction matches established cardholder patterns.",
            "tags": ["Known merchant", "Home city", "Usual amount", "Morning"],
            "actual": "legit",
            "features": [-0.67, 1.41, -1.11, -1.33, 1.39, -1.31, 1.89, -0.61,
                          0.31,  0.65, -0.86, -0.23, -0.20, 0.27, -0.05, -0.74,
                         -0.61, -0.39, -0.16,  0.39,  0.08,  0.81, -0.22,  0.71,
                         -0.14,  0.05,  0.53,  0.29, -0.26]
        },
        {
            "id": 5,
            "label": "Monthly subscription renewal",
            "description": "Recurring charge from known streaming service, same amount as previous months",
            "context": "Recurring transaction pattern with high merchant trust score. Zero anomalies detected.",
            "tags": ["Recurring payment", "Known merchant", "Consistent amount"],
            "actual": "legit",
            "features": [-2.83, -2.77, 2.54, -1.07, 2.84, -2.15, -1.80, -0.25,
                          3.07, -1.00,  1.85, -1.55,  1.25,  0.96, -0.48, -0.15,
                         -0.21,  1.06,  0.40, -0.52, -0.30,  0.11, -0.81,  0.04,
                         -0.03, -0.91,  0.11, -0.51, -0.31]
        },
        {
            "id": 6,
            "label": "Business travel hotel booking",
            "description": "Hotel charge in a city the cardholder has visited before, amount within travel budget",
            "context": "Slightly elevated risk due to travel pattern but within acceptable cardholder history.",
            "tags": ["Travel", "Known city", "Business expense"],
            "actual": "legit",
            "features": [-3.58,  2.32,  1.31,  3.26,  1.13,  2.87,  1.44, -0.72,
                          1.87,  7.40,  2.08, -0.06,  0.58, -2.43,  1.51, -1.24,
                         -0.39, -1.23,  0.10,  2.03, -1.06,  0.02, -0.13, -1.48,
                         -0.30,  0.06,  0.55,  0.51, -0.05]
        }
    ]

@app.post("/predict")
def predict(transaction: Transaction):
    X = np.array(transaction.features).reshape(1, -1)
    
    # Prediction
    prob = model.predict_proba(X)[0][1]
    is_fraud = bool(prob > 0.5)
    
    # SHAP explanation
    shap_vals = explainer.shap_values(X)[0]
    
    # Top 5 features driving this prediction
    feature_names = [f"V{i}" for i in range(1, 29)] + ["Amount"]
    top_features = sorted(
        zip(feature_names, shap_vals),
        key=lambda x: abs(x[1]),
        reverse=True
    )[:5]
    
    return {
        "fraud_probability": round(float(prob), 4),
        "is_fraud": is_fraud,
        "risk_level": "HIGH" if prob > 0.7 else "MEDIUM" if prob > 0.3 else "LOW",
        "top_factors": [
            {"feature": f, "impact": round(float(v), 4)}
            for f, v in top_features
        ]
    }
# ```

# **Then create `app/__init__.py`** — just an empty file. Your folder structure should now look like:
# ```
# fraud-project/
# ├── app/
# │   ├── __init__.py
# │   └── main.py
# ├── data/
# ├── models/
# │   ├── fraud_model.pkl
# │   ├── scaler.pkl
# │   └── shap_explainer.pkl
# └── notebooks/