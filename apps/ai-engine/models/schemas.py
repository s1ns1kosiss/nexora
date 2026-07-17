from pydantic import BaseModel
from typing import Optional


class AnalyzeRequest(BaseModel):
    project_id: str
    conversation_id: str
    message: str
    history: list[dict] = []


class AnalyzeResponse(BaseModel):
    response: str
    project_type: Optional[str] = None
    modules: Optional[list[str]] = None
    complexity: Optional[str] = None
    missing_information: Optional[list[str]] = None


class ArchitectureRequest(BaseModel):
    project_id: str
    requirements: list[str]
    context: Optional[str] = None


class ArchitectureResponse(BaseModel):
    frontend: dict
    backend: dict
    database: dict
    infrastructure: dict
    reasoning: str


class FinancialRequest(BaseModel):
    project_id: str
    architecture: Optional[dict] = None
    team_size: Optional[int] = None
    duration_months: Optional[int] = None


class FinancialResponse(BaseModel):
    development_cost: float
    infrastructure_cost: float
    maintenance_cost: float
    tco: float
    assumptions: list[str]
    currency: str = "USD"


class RiskRequest(BaseModel):
    project_id: str
    architecture: Optional[dict] = None
    requirements: list[str] = []


class RiskResponse(BaseModel):
    overall: str
    technical_complexity: dict
    security: dict
    dependencies: dict
    scalability: dict


class ReportRequest(BaseModel):
    project_id: str
    architecture: Optional[dict] = None
    financial: Optional[dict] = None
    risk: Optional[dict] = None
    requirements: list[str] = []
