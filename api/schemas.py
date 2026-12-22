"""Defines the shape of the data the website sends and receives, and converts answers into the model's codes."""

from typing import Literal

#Pydantic (installed with FastAPI) checks incoming data automatically and rejects anything invalid with a clear error.
from pydantic import BaseModel, Field

#describes the form the website sends: one field per question.
class RiskRequest(BaseModel):
    """One person's answers, in everyday terms. Pydantic rejects missing or out-of-range values."""

    age: int = Field(..., ge=18, le=120, description="Age in years (adults only)")
    sex: Literal["female", "male"]
    height_cm: float = Field(..., ge=100, le=250, description="Height in centimetres")
    weight_kg: float = Field(..., ge=25, le=350, description="Weight in kilograms")

    high_bp: bool = Field(..., description="Ever told by a health professional you have high blood pressure")
    high_chol: bool = Field(..., description="Ever told you have high cholesterol")
    chol_check: bool = Field(..., description="Cholesterol checked in the past 5 years")
    smoker: bool = Field(..., description="Smoked at least 100 cigarettes in your life")
    stroke: bool = Field(..., description="Ever told you had a stroke")
    heart_disease: bool = Field(..., description="Ever had coronary heart disease or a heart attack")
    phys_activity: bool = Field(..., description="Any physical activity or exercise in the past 30 days, apart from your job")
    fruits: bool = Field(..., description="Eat fruit at least once a day")
    veggies: bool = Field(..., description="Eat vegetables at least once a day")
    heavy_alcohol: bool = Field(..., description="Men: more than 14 drinks a week; women: more than 7")
    diff_walk: bool = Field(..., description="Serious difficulty walking or climbing stairs")

    gen_health: int = Field(..., ge=1, le=5, description="General health: 1 excellent, 2 very good, 3 good, 4 fair, 5 poor")
    ment_health_days: int = Field(..., ge=0, le=30, description="Days of poor mental health in the past 30 days")
    phys_health_days: int = Field(..., ge=0, le=30, description="Days of poor physical health in the past 30 days")

    @property
    def bmi(self) -> float:
        """Body Mass Index = weight (kg) / height (m) squared."""
        return self.weight_kg / (self.height_cm / 100) ** 2

    @staticmethod
    def age_to_band(age: int) -> int:
        """Convert age in years into the survey's 13 age bands (1 = 18-24 ... 13 = 80+)."""
        if age < 25:
            return 1
        return min(13, (age - 25) // 5 + 2)

    def to_model_features(self) -> dict[str, int]:
        """Translate the answers into the exact 17 codes the model was trained on."""
        return {
            "HighBP": int(self.high_bp),
            "HighChol": int(self.high_chol),
            "CholCheck": int(self.chol_check),
            "BMI": max(12, round(self.bmi)),
            "Smoker": int(self.smoker),
            "Stroke": int(self.stroke),
            "HeartDiseaseorAttack": int(self.heart_disease),
            "PhysActivity": int(self.phys_activity),
            "Fruits": int(self.fruits),
            "Veggies": int(self.veggies),
            "HvyAlcoholConsump": int(self.heavy_alcohol),
            "GenHlth": self.gen_health,
            "MentHlth": self.ment_health_days,
            "PhysHlth": self.phys_health_days,
            "DiffWalk": int(self.diff_walk),
            "Sex": 1 if self.sex == "male" else 0,
            "Age": self.age_to_band(self.age),
        }


class Contribution(BaseModel):
    """How one answer moved the person's risk."""

    feature: str
    label: str
    value: float
    points: float = Field(..., description="Percentage points this answer added (+) or removed (-)")
    modifiable: bool = Field(..., description="True if the person can change this factor")


class RiskResponse(BaseModel):
    """Everything the website needs to display a result."""

    risk_percent: float
    band: Literal["low", "moderate", "high"]
    base_percent: float
    bmi: float
    contributions: list[Contribution]
    advice: list[str]
    next_step: str