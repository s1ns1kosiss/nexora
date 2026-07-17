from fastapi import APIRouter
from models.schemas import AnalyzeRequest, AnalyzeResponse
from services.analyzer import RequirementAnalyzer

router = APIRouter()
analyzer = RequirementAnalyzer()


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_requirement(request: AnalyzeRequest):
    response_text = await analyzer.analyze(request.message, request.history)

    return AnalyzeResponse(
        response=response_text,
    )


@router.get("/health")
async def health():
    return {"status": "ok", "service": "nexora-ai-engine"}
