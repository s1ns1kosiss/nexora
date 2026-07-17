from services.gemini import GeminiProvider

SYSTEM_PROMPT = """Usted es el Motor de Arquitectura de Nexora, un Arquitecto de Software Senior.

Genere recomendaciones integrales de arquitectura que cubran:
1. Stack tecnológico frontend con justificación
2. Stack tecnológico backend con justificación
3. Selección de base de datos con justificación
4. Diseño de infraestructura con justificación

Para cada capa, explique POR QUÉ eligió tecnologías específicas.
Considere: escalabilidad, experiencia del equipo, requisitos del proyecto y presupuesto."""


class ArchitectureEngine:
    def __init__(self):
        self.provider = GeminiProvider()

    async def generate(self, requirements: list[str], context: str = "") -> str:
        req_text = "\n".join([f"- {r}" for r in requirements])
        prompt = f"**Requisitos:**\n{req_text}\n\n**Contexto Adicional:**\n{context}" if context else f"**Requisitos:**\n{req_text}"
        return await self.provider.generate(prompt, SYSTEM_PROMPT)
