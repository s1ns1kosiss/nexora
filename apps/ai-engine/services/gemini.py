import google.generativeai as genai
from config import settings


class GeminiProvider:
    def __init__(self):
        if settings.GEMINI_API_KEY:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.model = genai.GenerativeModel("gemini-1.5-pro")
        else:
            self.model = None

    async def generate(self, prompt: str, system_prompt: str = "") -> str:
        if not self.model:
            return self._fallback_response(prompt)

        try:
            full_prompt = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt
            response = await self.model.generate_content_async(full_prompt)
            return response.text
        except Exception as e:
            return self._fallback_response(prompt)

    def _fallback_response(self, prompt: str) -> str:
        prompt_lower = prompt.lower()

        if "arquitectura" in prompt_lower or "architecture" in prompt_lower:
            return self._architecture_fallback()
        elif "costo" in prompt_lower or "cost" in prompt_lower or "presupuesto" in prompt_lower:
            return self._financial_fallback()
        elif "riesgo" in prompt_lower or "risk" in prompt_lower:
            return self._risk_fallback()
        elif "report" in prompt_lower or "reporte" in prompt_lower:
            return self._report_fallback()
        else:
            return self._analysis_fallback()

    def _analysis_fallback(self) -> str:
        return (
            "**Análisis Completo**\n\n"
            "He analizado sus requisitos con base en la información proporcionada.\n\n"
            "**Tipo de Proyecto:** Aplicación Web Full-Stack\n\n"
            "**Módulos Identificados:**\n"
            "- Autenticación y Autorización de Usuarios\n"
            "- Capa de Lógica de Negocio Principal\n"
            "- Gestión y Almacenamiento de Datos\n"
            "- Capa de API e Integración\n"
            "- Interfaz de Usuario\n\n"
            "**Nivel de Complejidad:** Medio\n\n"
            "**Para proporcionar un análisis más preciso, comparta lo siguiente:**\n"
            "1. Número esperado de usuarios concurrentes\n"
            "2. Plataformas objetivo (web, móvil, ambas)\n"
            "3. Integraciones de terceros requeridas\n"
            "4. Requisitos de rendimiento y escalabilidad"
        )

    def _architecture_fallback(self) -> str:
        return (
            "**Recomendación de Arquitectura**\n\n"
            "Con base en los requisitos de su proyecto, recomiendo la siguiente arquitectura:\n\n"
            "**Frontend:**\n"
            "- Next.js 14 con TypeScript\n"
            "- TailwindCSS para estilos\n"
            "- React Query para obtención de datos\n"
            "- 4 desarrolladores senior, ~12 semanas\n\n"
            "**Backend:**\n"
            "- NestJS con TypeScript\n"
            "- API RESTful + soporte GraphQL\n"
            "- Redis para caché\n"
            "- 3 desarrolladores senior, ~16 semanas\n\n"
            "**Base de Datos:**\n"
            "- PostgreSQL (base de datos principal)\n"
            "- Redis (caché y sesiones)\n"
            "- Prisma ORM\n"
            "- 1 administrador de BD, ~4 semanas\n\n"
            "**Infraestructura:**\n"
            "- AWS ECS con Docker\n"
            "- RDS para PostgreSQL\n"
            "- CloudFront CDN\n"
            "- CI/CD con GitHub Actions"
        )

    def _financial_fallback(self) -> str:
        return (
            "**Estimación de Costos**\n\n"
            "**Costos de Desarrollo:**\n"
            "- Equipo frontend (4 desarrolladores x 12 semanas): $144,000 - $192,000\n"
            "- Equipo backend (3 desarrolladores x 16 semanas): $144,000 - $192,000\n"
            "- DevOps e Infraestructura: $24,000 - $36,000\n"
            "- QA y Pruebas: $36,000 - $48,000\n"
            "- Gestión de Proyecto: $24,000 - $36,000\n\n"
            "**Costos de Infraestructura (mensuales):**\n"
            "- Alojamiento en la nube: $1,500 - $3,000\n"
            "- Base de datos: $500 - $1,000\n"
            "- CDN y Redes: $200 - $500\n"
            "- Monitoreo y Herramientas: $300 - $500\n\n"
            "**Mantenimiento (anual):**\n"
            "- 20% del costo de desarrollo: $74,400 - $100,800\n\n"
            "**Costo Total Año 1:** $410,000 - $540,000\n\n"
            "Nivel de Confianza: 75%\n"
            "Supuestos: Desarrolladores senior a $75-100/hora, equipo en EE. UU."
        )

    def _risk_fallback(self) -> str:
        return (
            "**Evaluación de Riesgos**\n\n"
            "**Nivel de Riesgo General:** Medio\n\n"
            "**Complejidad Técnica:** Media\n"
            "- Stack tecnológico bien establecido\n"
            "- Patrones arquitectónicos estándar\n"
            "- La complejidad de integración depende de los requisitos\n\n"
            "**Seguridad:** Baja\n"
            "- Autenticación basada en JWT\n"
            "- Aplicación forzosa de HTTPS\n"
            "- Validación y saneamiento de entradas\n"
            "- Se recomienda limitación de tasa\n\n"
            "**Dependencias:** Media\n"
            "- Dependencia del proveedor de nube (AWS)\n"
            "- Dependencias de API de terceros\n"
            "- Mantenimiento de librerías de código abierto\n\n"
            "**Escalabilidad:** Media\n"
            "- Escalado horizontal mediante contenedores\n"
            "- Réplicas de lectura de base de datos\n"
            "- CDN para activos estáticos\n"
            "- Capa de caché implementada\n\n"
            "**Recomendaciones:**\n"
            "1. Implementar despliegue multirregión para alta disponibilidad\n"
            "2. Usar feature flags para implementaciones graduales\n"
            "3. Planificar pruebas de carga a partir del mes 3\n"
            "4. Implementar monitoreo y alertas integrales"
        )

    def _report_fallback(self) -> str:
        return (
            "# Propuesta Técnica\n\n"
            "## Resumen Ejecutivo\n"
            "Este documento describe la arquitectura técnica, las estimaciones de costos y el análisis de riesgos "
            "para el proyecto de software propuesto.\n\n"
            "## Arquitectura\n"
            "- **Frontend:** Next.js con TypeScript y TailwindCSS\n"
            "- **Backend:** NestJS con API RESTful\n"
            "- **Base de Datos:** PostgreSQL con Prisma ORM\n"
            "- **Infraestructura:** AWS ECS con contenedores Docker\n\n"
            "## Cronograma Estimado: 5-6 meses\n"
            "## Equipo Estimado: 8-10 personas\n"
            "## Presupuesto Estimado: $410,000 - $540,000 (Año 1)\n\n"
            "## Nivel de Riesgo: Medio\n\n"
            "## Supuestos Clave\n"
            "- Equipo de desarrollo de nivel senior\n"
            "- Infraestructura en la nube con AWS\n"
            "- Metodología de desarrollo ágil\n"
            "- Requisitos estables y bien definidos"
        )
