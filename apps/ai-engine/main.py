from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import analysis, architecture, financial, risk, report

app = FastAPI(
    title="Nexora AI Engine",
    description="AI-powered software architecture analysis engine",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analysis.router, prefix="/api", tags=["Analysis"])
app.include_router(architecture.router, prefix="/api", tags=["Architecture"])
app.include_router(financial.router, prefix="/api", tags=["Financial"])
app.include_router(risk.router, prefix="/api", tags=["Risk"])
app.include_router(report.router, prefix="/api", tags=["Report"])


@app.get("/")
async def root():
    return {
        "service": "Nexora AI Engine",
        "version": "0.1.0",
        "status": "operational",
    }
