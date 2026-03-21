# Fraud Detection Pipeline

End-to-end ML system for credit card fraud detection with real-time 
SHAP explainability and a full-stack React dashboard.

## Results
| Metric | Score |
|--------|-------|
| AUC-ROC | 0.9739 |
| Recall (fraud) | 88% |
| Precision (fraud) | 33% |
| F1 Score | 0.48 |

## Stack
| Layer | Technology |
|-------|-----------|
| Model | XGBoost + SMOTE |
| Explainability | SHAP TreeExplainer |
| Backend | FastAPI + Uvicorn |
| Frontend | React + Vite + Recharts + Tailwind |

## Project Structure
- `backend/` — FastAPI server, trained model, training notebook
- `frontend/` — React dashboard with SHAP visualisations

## Running locally

**Backend:**
```bash
cd backend
python -m venv fraud-env
fraud-env\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

## Features
- Real transaction examples from test dataset
- Per-prediction SHAP waterfall explanations
- Feature value range bars — shows what the model actually receives
- Model performance dashboard — AUC, confusion matrix, precision-recall
- Side-by-side transaction comparison
- Approximation mode with honest disclaimer about PCA limitations

## Key concepts demonstrated
- SMOTE applied after train/test split to prevent data leakage
- Recall prioritised over precision for fraud detection
- Train-serve skew identified and handled honestly in the UI
- SHAP Shapley values for regulatory-grade explainability