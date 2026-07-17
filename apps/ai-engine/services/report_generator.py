from services.gemini import GeminiProvider

SYSTEM_PROMPT = """Usted es el Generador de Reportes de Nexora, que crea propuestas técnicas profesionales.

Genere una propuesta integral con las siguientes secciones:
1. Resumen Ejecutivo
2. Diseño de Arquitectura y Stack Tecnológico
3. Estructura del Equipo y Cronograma
4. Desglose Detallado de Costos
5. Análisis de Riesgos y Mitigación
6. Supuestos y Restricciones

Formatee en markdown limpio apto para exportación a PDF.
Sea profesional, detallado y específico."""


class ReportGenerator:
    def __init__(self):
        self.provider = GeminiProvider()

    async def generate(self, requirements: list[str], architecture: dict = None, financial: dict = None, risk: dict = None) -> str:
        req_text = "\n".join([f"- {r}" for r in requirements])
        prompt = (
            f"**Requisitos:**\n{req_text}\n\n"
            f"**Arquitectura:**\n{architecture or 'Por definir'}\n\n"
            f"**Financiero:**\n{financial or 'Por calcular'}\n\n"
            f"**Evaluación de Riesgos:**\n{risk or 'Por evaluar'}\n\n"
            f"Genere una propuesta técnica integral."
        )
        return await self.provider.generate(prompt, SYSTEM_PROMPT)
