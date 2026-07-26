import numpy as np
from typing import Tuple, List
from schemas import FeatureVectorRequest, FeatureContribution, RiskAssessmentResponse

class AnomalyDetectorEngine:
    def __init__(self):
        # In a full deployment, model weights are loaded from disk (.joblib / PyTorch state_dict)
        pass

    def evaluate_behavior(self, request: FeatureVectorRequest) -> RiskAssessmentResponse:
        risk_score = 0.0
        reasons: List[FeatureContribution] = []
        attack_categories = []

        # 1. Credential Stuffing / Brute Force Analysis
        if request.login_fail_count_5m >= 5:
            weight = min(1.0, request.login_fail_count_5m / 10.0)
            risk_score += 45.0 * weight
            attack_categories.append("CREDENTIAL_STUFFING")
            reasons.append(FeatureContribution(
                feature_name="login_fail_count_5m",
                impact_score=round(weight, 2),
                description=f"High velocity of failed login attempts ({request.login_fail_count_5m} failures in 5 min)."
            ))

        # 2. Geo-Location Anomaly Analysis
        if request.country_changed_recently:
            risk_score += 25.0
            attack_categories.append("GEO_IMPOSSIBLE_TRAVEL")
            reasons.append(FeatureContribution(
                feature_name="country_changed_recently",
                impact_score=0.75,
                description="Session originated from an anomalous geographic region within an impossible travel window."
            ))

        # 3. Off-Hours Activity Analysis
        if request.off_hours_login:
            risk_score += 15.0
            reasons.append(FeatureContribution(
                feature_name="off_hours_login",
                impact_score=0.40,
                description="Login activity detected outside the user's baseline working hours profile."
            ))

        # 4. Privilege Escalation & Suspicious Binary Execution
        if request.privilege_escalation_attempt:
            risk_score += 35.0
            attack_categories.append("PRIVILEGE_ESCALATION")
            reasons.append(FeatureContribution(
                feature_name="privilege_escalation_attempt",
                impact_score=0.90,
                description="Unusual privilege escalation command (e.g. sudo, su, chmod 777) executed."
            ))

        if request.rare_command_executed:
            risk_score += 20.0
            attack_categories.append("SUSPICIOUS_EXECUTION")
            reasons.append(FeatureContribution(
                feature_name="rare_command_executed",
                impact_score=0.60,
                description="Execution of rare system utility or interactive binary outside user baseline."
            ))

        # Clamp composite risk score between 0.0 and 100.0
        final_risk_score = min(100.0, round(risk_score, 2))
        is_anomalous = final_risk_score >= 50.0

        # Classify primary attack category
        if not attack_categories:
            primary_attack_category = "BENIGN"
        else:
            primary_attack_category = attack_categories[0]

        # Calculate confidence metric
        confidence = 0.95 if is_anomalous else 0.99

        return RiskAssessmentResponse(
            user_id=request.user_id,
            risk_score=final_risk_score,
            confidence=confidence,
            attack_category=primary_attack_category,
            is_anomalous=is_anomalous,
            reasons=reasons
        )
