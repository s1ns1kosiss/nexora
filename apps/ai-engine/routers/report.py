from fastapi import APIRouter
from models.schemas import ReportRequest
from services.report_generator import ReportGenerator

router = APIRouter()
generator = ReportGenerator()


@router.post("/report")
async def generate_report(request: ReportRequest):
    response_text = await generator.generate(
        requirements=request.requirements,
        architecture=request.architecture,
        financial=request.financial,
        risk=request.risk,
    )

    return {"report": response_text, "format": "markdown"}
