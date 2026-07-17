from fastapi import APIRouter
from models.schemas import ArchitectureRequest, ArchitectureResponse
from services.architecture_engine import ArchitectureEngine

router = APIRouter()
engine = ArchitectureEngine()


@router.post("/architecture", response_model=ArchitectureResponse)
async def generate_architecture(request: ArchitectureRequest):
    response_text = await engine.generate(request.requirements, request.context)

    # Parse the response into structured format
    lines = response_text.split("\n")
    frontend = {"recommendation": "", "reasoning": ""}
    backend = {"recommendation": "", "reasoning": ""}
    database = {"recommendation": "", "reasoning": ""}
    infrastructure = {"recommendation": "", "reasoning": ""}

    current_section = None
    for line in lines:
        lower = line.lower()
        if "frontend" in lower:
            current_section = "frontend"
        elif "backend" in lower:
            current_section = "backend"
        elif "database" in lower or "base de datos" in lower:
            current_section = "database"
        elif "infrastructure" in lower or "infraestructura" in lower:
            current_section = "infrastructure"

        if current_section == "frontend":
            frontend["recommendation"] += line + "\n"
        elif current_section == "backend":
            backend["recommendation"] += line + "\n"
        elif current_section == "database":
            database["recommendation"] += line + "\n"
        elif current_section == "infrastructure":
            infrastructure["recommendation"] += line + "\n"

    return ArchitectureResponse(
        frontend=frontend,
        backend=backend,
        database=database,
        infrastructure=infrastructure,
        reasoning=response_text,
    )
