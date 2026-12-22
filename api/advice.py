"""Rule-based explanations and advice for DiaRisk, based on the person's answers and public-health guidelines."""

from schemas import Contribution, RiskRequest, RiskResponse

# Plain-English names for each model variable, shown in the explanation chart
LABELS = {
    "HighBP": "High blood pressure",
    "HighChol": "High cholesterol",
    "CholCheck": "Cholesterol check in the last 5 years",
    "BMI": "Body Mass Index (BMI)",
    "Smoker": "Smoking history",
    "Stroke": "Previous stroke",
    "HeartDiseaseorAttack": "Heart disease or heart attack",
    "PhysActivity": "Physical activity",
    "Fruits": "Daily fruit",
    "Veggies": "Daily vegetables",
    "HvyAlcoholConsump": "Heavy alcohol use",
    "GenHlth": "General health rating",
    "MentHlth": "Poor mental health days",
    "PhysHlth": "Poor physical health days",
    "DiffWalk": "Difficulty walking",
    "Sex": "Sex",
    "Age": "Age",
}

# Factors a person can change or manage (advice is only given for these)
MODIFIABLE = {"BMI", "PhysActivity", "Fruits", "Veggies", "HvyAlcoholConsump",
              "Smoker", "HighBP", "HighChol", "CholCheck"}

MIN_POINTS_TO_SHOW = 0.1   # hide factors that moved the risk by less than 0.1 percentage points


def build_contributions(result: dict) -> list[Contribution]:
    """Turn the model's raw SHAP results into labelled items for the explanation chart."""
    items = []
    for c in result["contributions"]:
        if abs(c["points"]) < MIN_POINTS_TO_SHOW:
            continue
        items.append(Contribution(
            feature=c["feature"],
            label=LABELS[c["feature"]],
            value=c["value"],
            points=c["points"],
            modifiable=c["feature"] in MODIFIABLE,
        ))
    return items


def build_advice(req: RiskRequest) -> list[str]:
    """Personal lifestyle advice based on the person's own answers (not on the model's internals)."""
    advice = []
    bmi = req.bmi

    if bmi >= 25:
        low_kg, high_kg = req.weight_kg * 0.05, req.weight_kg * 0.07
        category = "obesity range (30 or above)" if bmi >= 30 else "overweight range (25 to 29.9)"
        advice.append(
            f"Your BMI of {bmi:.1f} is in the {category}. In the US Diabetes "
            f"Prevention Program, losing 5-7% of body weight (about {low_kg:.0f}-{high_kg:.0f} kg for you) "
            f"together with 150 minutes of activity a week lowered type 2 diabetes cases by 58%."
        )
    if not req.phys_activity:
        advice.append(
            "Aim for at least 150 minutes a week of moderate activity, such as brisk walking, plus "
            "muscle-strengthening exercise on 2 or more days, as the World Health Organization recommends. "
            "Any amount is better than none."
        )
    if req.high_bp:
        advice.append("Keep your blood pressure under regular review with a health professional and follow any treatment plan.")
    if req.high_chol:
        advice.append("Keep your cholesterol under review with a health professional; diet, activity and prescribed treatment all help.")
    if not req.chol_check:
        advice.append("You haven't had a cholesterol check in the last 5 years. Ask for one at your next health visit.")
    if req.smoker:
        advice.append("If you still smoke, stopping lowers your risk of diabetes complications, heart disease and stroke. Free support to quit is widely available.")
    if req.heavy_alcohol:
        advice.append("Cutting down on alcohol helps with weight, blood pressure and overall health.")
    if not req.fruits or not req.veggies:
        advice.append("Include fruit and vegetables every day, and choose whole grains and water over sugary drinks.")
    if not advice:
        advice.append("Your answers show no major lifestyle risk factors. Keep up your healthy habits and regular check-ups.")
    return advice


def build_next_step(req: RiskRequest, band: str) -> str:
    """The recommended action, combining the model's band with screening guidelines."""
    if band == "high":
        return ("Arrange a blood sugar test (HbA1c or fasting glucose) with a doctor or clinic soon. "
                "Only a blood test can confirm or rule out diabetes or prediabetes.")
    if band == "moderate":
        return ("Ask for a blood sugar test (HbA1c or fasting glucose) at your next health check-up, "
                "and use the advice below to lower your risk.")

    # Low band: still apply screening guidelines, which do not depend on the model
    other_risk = req.high_bp or req.high_chol or req.heart_disease or not req.phys_activity
    if req.age >= 35:
        return ("Your estimated risk is low. Guidelines still recommend a routine blood sugar test for "
                "adults aged 35 and over, so ask about one at your next check-up.")
    if req.bmi >= 25 and other_risk:
        return ("Your estimated risk is low, but guidelines recommend a blood sugar test for adults of any "
                "age with a BMI of 25 or more and another risk factor. Ask about one at your next check-up.")
    return "Your estimated risk is low. Keep up healthy habits and check again if your health changes."


def build_response(req: RiskRequest, result: dict) -> RiskResponse:
    """Assemble everything the website displays."""
    return RiskResponse(
        risk_percent=round(result["probability"] * 100, 1),
        band=result["band"],
        base_percent=round(result["base_probability"] * 100, 1),
        bmi=round(req.bmi, 1),
        contributions=build_contributions(result),
        advice=build_advice(req),
        next_step=build_next_step(req, result["band"]),
    )