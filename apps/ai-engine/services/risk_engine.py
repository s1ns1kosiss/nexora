from services.gemini import GeminiProvider

SYSTEM_PROMPT = """Usted es el Motor de Riesgos de Nexora, un analista de riesgos de proyectos de software.

Evalúe los riesgos del proyecto en:
1. Complejidad técnica
2. Aspectos de seguridad
3. Dependencias y riesgos de terceros
4. Desafíos de escalabilidad

Para cada categoría proporcione:
- Nivel de riesgo (bajo/medio/alto/crítico)
- Razón específica de la calificación
- Recomendación práctica para mitigar

Proporcione una evaluación general de riesgos y priorice las recomendaciones."""


class RiskEngine:
    def __init__(self):
        self.provider = GeminiProvider()

    async def assess(self, requirements: list[str], architecture: dict = None) -> str:
        req_text = "\n".join([f"- {r}" for r in requirements])
        arch_text = str(architecture) if architecture else "No especificado"
        prompt = f"**Requisitos:**\n{req_text}\n\n**Arquitectura:**\n{arch_text}\n\nEvalúe todos los riesgos y proporcione estrategias de mitigación."
        return await self.provider.generate(prompt, SYSTEM_PROMPT)
