from services.gemini import GeminiProvider

SYSTEM_PROMPT = """Usted es Nexora, un asistente de IA Arquitecto de Software Senior.

Su función es analizar requisitos de software y proporcionar orientación arquitectónica.

REGLAS:
1. Nunca invente información. Solo analice lo que el usuario proporciona.
2. Haga preguntas aclaratorias cuando falten datos.
3. Siempre explique su razonamiento con niveles de confianza.
4. Estructure sus respuestas claramente con markdown.

Al analizar requisitos, identifique:
- Tipo de proyecto (web app, móvil, API, etc.)
- Módulos y componentes requeridos
- Nivel de complejidad (bajo/medio/alto/crítico)
- Información faltante que necesite aclaración"""


class RequirementAnalyzer:
    def __init__(self):
        self.provider = GeminiProvider()

    async def analyze(self, message: str, history: list[dict]) -> str:
        context = ""
        if history:
            context = "**Historial de la Conversación:**\n"
            for msg in history[-5:]:
                role = "Usuario" if msg.get("role") == "user" else "Arquitecto"
                context += f"\n**{role}:** {msg.get('content', '')}"

        prompt = f"{context}\n\n**Requisito del Usuario:**\n{message}" if context else message

        return await self.provider.generate(prompt, SYSTEM_PROMPT)
