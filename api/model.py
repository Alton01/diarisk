"""Loads the trained DiaRisk model and turns a person's 17 answers into a risk estimate with SHAP explanations."""

import json
from collections.abc import Mapping
import math
from pathlib import Path

import numpy as np
import xgboost as xgb

MODEL_DIR = Path(__file__).parent / "models"

# Settings saved by the training notebook (variable order, BMI cap, risk-band cut-offs, test scores)
with open(MODEL_DIR / "diarisk_metadata.json", encoding="utf-8") as f:
    METADATA = json.load(f)

FEATURES: list[str] = METADATA["features"]
BMI_CAP: int = METADATA["bmi_cap"]
LOW_CUTOFF: float = METADATA["risk_bands"]["low_below"]
HIGH_CUTOFF: float = METADATA["risk_bands"]["high_from"]

# Load the trained model once, when the API starts, so every request is fast
_booster = xgb.Booster()
_booster.load_model(str(MODEL_DIR / "diarisk_xgb.json"))


def _sigmoid(log_odds: float) -> float:
    """Convert the model's internal score (log-odds) into a probability between 0 and 1."""
    return 1.0 / (1.0 + math.exp(-log_odds))


def risk_band(probability: float) -> str:
    """Place a probability into the Low / Moderate / High band chosen in the notebook."""
    if probability < LOW_CUTOFF:
        return "low"
    if probability < HIGH_CUTOFF:
        return "moderate"
    return "high"


def predict(answers: Mapping[str, float]) -> dict:
    """Return the risk, its band, and how much each answer pushed the risk up or down."""
    values = dict(answers)
    values["BMI"] = min(values["BMI"], BMI_CAP)          # same BMI cap as in training

    #puts the answers in the exact training order, as a single row.

    row = np.array([[values[f] for f in FEATURES]], dtype=np.float32)
    #packages the row with the same names and types the model was trained on.
    dmatrix = xgb.DMatrix(row, feature_names=FEATURES, feature_types=_booster.feature_types)

    probability = float(_booster.predict(dmatrix)[0])
    contribs = _booster.predict(dmatrix, pred_contribs=True)[0]
    base_log_odds = float(contribs[-1])
    shap_values = contribs[:-1]

    # Turn SHAP log-odds pushes into percentage-point changes that add up exactly
    # from the starting risk to this person's final risk (largest effects first)
    order = sorted(range(len(FEATURES)), key=lambda i: abs(shap_values[i]), reverse=True)
    running = base_log_odds
    contributions = []
    for i in order:
        before = _sigmoid(running)
        running += float(shap_values[i])
        contributions.append({
            "feature": FEATURES[i],
            "value": values[FEATURES[i]],
            "shap": round(float(shap_values[i]), 4),
            "points": round((_sigmoid(running) - before) * 100, 2),
        })
    #sends back the probability, band, starting risk and each factor's contribution, rounded for display.
    return {
        "probability": round(probability, 4),
        "band": risk_band(probability),
        "base_probability": round(_sigmoid(base_log_odds), 4),
        "contributions": contributions,
    }