from fastapi import FastAPI, HTTPException, status
from schemas import FeatureVectorRequest, RiskAssessmentResponse
from models.anomaly_detector import AnomalyDetectorEngine

app = FastAPI(
    title="Cybersecurity Behavioral Anomaly Detection ML Engine",
    description="FastAPI service serving ML risk scoring for SOC telemetry vectors",
    version="1.0.0"
)

detector_engine = AnomalyDetectorEngine()

@app.get("/health", status_code=status.HTTP_200_OK)
def health_check():
    return {"status": "healthy", "service": "python-ml-service", "version": "1.0.0"}

@app.post("/predict", response_model=RiskAssessmentResponse, status_code=status.HTTP_200_OK)
def predict_behavioral_risk(request: FeatureVectorRequest):
    try:
        assessment = detector_engine.evaluate_behavior(request)
        return assessment
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference Engine Error: {str(e)}"
        )
