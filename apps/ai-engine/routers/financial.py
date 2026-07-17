from fastapi import APIRouter
from models.schemas import FinancialRequest, FinancialResponse
from services.financial_engine import FinancialEngine

router = APIRouter()
engine = FinancialEngine()


@router.post("/financial", response_model=FinancialResponse)
async def estimate_costs(request: FinancialRequest):
    response_text = await engine.estimate(
        requirements=[],
        architecture=request.architecture,
        team_size=request.team_size,
        duration=request.duration_months,
    )

    return FinancialResponse(
        development_cost=0,
        infrastructure_cost=0,
        maintenance_cost=0,
        tco=0,
        assumptions=[response_text],
    )
