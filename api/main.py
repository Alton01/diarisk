"""DiaRisk API: receives a person's answers and returns their diabetes risk with explanations and advice."""

# os reads settings from the environment, such as the allowed website address.
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from advice import build_response
from model import METADATA, predict
from schemas import RiskRequest, RiskResponse

app = FastAPI(
    title="DiaRisk API",
    description="Estimates diabetes/prediabetes risk from 17 health indicators with an XGBoost model "
                "and explains each result with SHAP. A screening aid, not a diagnosis.",
    version="1.0.0",
)

# Which websites may call this API from a browser (comma-separated list, set on Vercel)
allowed_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/")
def health() -> dict:
    """Quick check that the API is running."""
    return {"status": "ok", "service": "DiaRisk API"}


@app.get("/api/model-info")
def model_info() -> dict:
    """Model details and honest test-set scores, for the website's 'About the model' page."""
    return {
        "model_name": METADATA["model_name"],
        "data_source": METADATA["data_source"],
        "n_features": len(METADATA["features"]),
        "risk_bands": METADATA["risk_bands"],
        "test_metrics": METADATA["test_metrics"],
    }


@app.post("/api/predict", response_model=RiskResponse)
def predict_risk(req: RiskRequest) -> RiskResponse:
    """Validate the answers, run the model, and return the risk with explanations and advice."""
    result = predict(req.to_model_features())
    return build_response(req, result)