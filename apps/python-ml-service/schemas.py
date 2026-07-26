from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class FeatureVectorRequest(BaseModel):
    user_id: str = Field(..., description="Unique User Identifier")
    device_id: Optional[str] = Field(None, description="Unique Device Identifier")
    login_fail_count_5m: int = Field(0, description="Failed logins in past 5 minutes")
    off_hours_login: bool = Field(False, description="Flag indicating login outside usual hours")
    country_changed_recently: bool = Field(False, description="Geo-location anomaly flag")
    command_frequency_1h: int = Field(0, description="Total commands executed in past 1 hour")
    rare_command_executed: bool = Field(False, description="Execution of rare administrative or system binary")
    privilege_escalation_attempt: bool = Field(False, description="Execution of sudo, su, or chmod elevated commands")

class FeatureContribution(BaseModel):
    feature_name: str
    impact_score: float = Field(..., description="Normalized contribution weight (0.0 to 1.0)")
    description: str

class RiskAssessmentResponse(BaseModel):
    user_id: str
    risk_score: float = Field(..., description="Composite Risk Score between 0.0 and 100.0")
    confidence: float = Field(..., description="Model confidence score between 0.0 and 1.0")
    attack_category: str = Field(..., description="Classified attack vector (e.g. CREDENTIAL_STUFFING, INSIDER_THREAT, SUSPICIOUS_EXECUTION, BENIGN)")
    is_anomalous: bool
    reasons: List[FeatureContribution]
