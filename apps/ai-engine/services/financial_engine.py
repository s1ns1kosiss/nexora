from services.gemini import GeminiProvider

SYSTEM_PROMPT = """Usted es el Motor Financiero de Nexora, un estimador de costos de proyectos de software.

Calcule costos de desarrollo, costos de infraestructura, costos de mantenimiento y costo total de propiedad (TCO).

REGLAS IMPORTANTES:
- Muestre TODOS los supuestos con claridad
- Proporcione rangos de costos, no números únicos
- Considere el tamaño del equipo, la ubicación y el nivel de experiencia
- Incluya costos de infraestructura según la escala
- Calcule el TCO para el Año 1 y el Año 3
- Muestre el nivel de confianza (0-100%)

Use tarifas de mercado para desarrolladores senior ($80-120/hora EE. UU., $40-60/hora LATAM, $25-40/hora India)"""


class FinancialEngine:
    def __init__(self):
        self.provider = GeminiProvider()

    async def estimate(self, requirements: list[str], architecture: dict = None, team_size: int = None, duration: int = None) -> str:
        req_text = "\n".join([f"- {r}" for r in requirements])
        arch_text = str(architecture) if architecture else "No especificado"
        prompt = (
            f"**Requisitos:**\n{req_text}\n\n"
            f"**Arquitectura:**\n{arch_text}\n\n"
            f"**Tamaño del Equipo:** {team_size or 'Por determinar'}\n"
            f"**Duración:** {duration or 'Por determinar'} meses\n\n"
            f"Proporcione una estimación detallada de costos con supuestos."
        )
        return await self.provider.generate(prompt, SYSTEM_PROMPT)
