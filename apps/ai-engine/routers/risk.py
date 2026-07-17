from fastapi import APIRouter
from models.schemas import RiskRequest, RiskResponse
from services.risk_engine import RiskEngine

router = APIRouter()
engine = RiskEngine()


@router.post("/risk", response_model=RiskResponse)
async def assess_risks(request: RiskRequest):
    response_text = await engine.assess(request.requirements, request.architecture)

    return RiskResponse(
        overall="medium",
        technical_complexity={"level": "medium", "reason": response_text[:200], "recommendation": "Review analysis"},
        security={"level": "low", "reason": "Pending detailed security review", "recommendation": "Standard security measures apply"},
        dependencies={"level": "medium", "reason": "Third-party dependencies need evaluation", "recommendation": "Audit dependencies"},
        scalability={"level": "medium", "reason": "Scalability depends on architecture choices", "recommendation": "Plan for horizontal scaling"},
    )
