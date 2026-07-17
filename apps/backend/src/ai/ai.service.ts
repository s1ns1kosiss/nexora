import { Injectable, Logger } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { firstValueFrom } from 'rxjs'
import { ConversationsService } from '../conversations/conversations.service'
import { RequirementsService } from '../requirements/requirements.service'
import { ArchitectureService } from '../architecture/architecture.service'
import { CostEstimatesService } from '../cost-estimates/cost-estimates.service'
import { ReportsService } from '../reports/reports.service'
import { RiskService } from '../risk/risk.service'

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:8000'

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name)

  constructor(
    private readonly httpService: HttpService,
    private readonly conversationsService: ConversationsService,
    private readonly requirementsService: RequirementsService,
    private readonly architectureService: ArchitectureService,
    private readonly costEstimatesService: CostEstimatesService,
    private readonly reportsService: ReportsService,
    private readonly riskService: RiskService,
  ) {}

  async analyze(options: {
    projectId: string
    message: string
    history?: { role: string; content: string }[]
  }) {
    const { projectId, message, history = [] } = options

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${AI_ENGINE_URL}/api/analyze`, {
          project_id: projectId,
          conversation_id: projectId,
          message,
          history,
        }),
      )
      return { success: true, data: response.data }
    } catch (error: any) {
      this.logger.warn(`AI Engine no disponible (${error.message}), usando fallback`)
      return { success: false, data: null }
    }
  }

  async sendMessage(conversationId: string, message: string) {
    const conversation = await this.conversationsService.findById(conversationId)
    const projectId = conversation.projectId

    const aiResponse = await this.analyze({
      projectId,
      message,
      history: conversation.messages.map((m: any) => ({ role: m.role, content: m.content })),
    })

    const userMessage = await this.conversationsService.addMessage(conversationId, 'user', message)

    let assistantMessage
    if (aiResponse.success && aiResponse.data?.response) {
      assistantMessage = await this.conversationsService.addMessage(
        conversationId,
        'assistant',
        aiResponse.data.response,
      )
    } else {
      const fallback = this.getFallbackResponse(message)
      assistantMessage = await this.conversationsService.addMessage(conversationId, 'assistant', fallback)
    }

    return { userMessage, assistantMessage }
  }

  async converse(projectId: string, message: string, userId: string) {
    const existing = await this.conversationsService.findByProject(projectId).catch(() => null)
    const conversationId = existing?.id || (await this.conversationsService.create(projectId)).id
    return this.sendMessage(conversationId, message)
  }

  async generateArchitecture(projectId: string) {
    const requirements = await this.requirementsService.findByProject(projectId)

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${AI_ENGINE_URL}/api/architecture`, {
          project_id: projectId,
          requirements: requirements.map((r: any) => r.content),
        }),
      )

      const data = response.data
      const arch = await this.architectureService.create({
        projectId,
        frontend: data.frontend?.recommendation || data.frontend || 'No especificado',
        frontendReason: data.frontend?.reasoning || '',
        backend: data.backend?.recommendation || data.backend || 'No especificado',
        backendReason: data.backend?.reasoning || '',
        database: data.database?.recommendation || data.database || 'No especificado',
        databaseReason: data.database?.reasoning || '',
        infrastructure: data.infrastructure?.recommendation || data.infrastructure || 'No especificado',
        infraReason: data.infrastructure?.reasoning || '',
        reasoning: data.reasoning || 'Generado por Nexora AI',
        name: 'Arquitectura Recomendada',
      })
      return arch
    } catch (error: any) {
      this.logger.warn(`AI Engine no disponible para arquitectura, usando fallback`)
      return this.generateArchitectureFallback(projectId)
    }
  }

  async generateArchitectureV2(projectId: string) {
    const requirements = await this.requirementsService.findByProject(projectId)

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${AI_ENGINE_URL}/api/architecture`, {
          project_id: projectId,
          requirements: requirements.map((r: any) => r.content),
          context: 'Generate an alternative architecture with different technology choices',
        }),
      )

      const data = response.data
      const arch = await this.architectureService.create({
        projectId,
        frontend: data.frontend?.recommendation || data.frontend || 'No especificado',
        frontendReason: data.frontend?.reasoning || '',
        backend: data.backend?.recommendation || data.backend || 'No especificado',
        backendReason: data.backend?.reasoning || '',
        database: data.database?.recommendation || data.database || 'No especificado',
        databaseReason: data.database?.reasoning || '',
        infrastructure: data.infrastructure?.recommendation || data.infrastructure || 'No especificado',
        infraReason: data.infrastructure?.reasoning || '',
        reasoning: data.reasoning || 'Alternativa generada por Nexora AI',
        name: `Opción ${((await this.architectureService.findLatest(projectId))?.version || 0) + 1}`,
      })
      return arch
    } catch {
      this.logger.warn('AI Engine no disponible para variante de arquitectura')
      return this.generateArchitectureFallback(projectId, true)
    }
  }

  private async generateArchitectureFallback(projectId: string, isAlternative = false) {
    const options = [
      {
        name: 'Stack Moderno (Next.js + NestJS)',
        frontend: 'Next.js 14 + TypeScript + TailwindCSS\nReact Query, Server Components, App Router, SSR/SSG',
        frontendReason: 'Next.js ofrece el mejor equilibrio entre DX, rendimiento y SEO. TypeScript proporciona type safety. TailwindCSS acelera el desarrollo de UI.',
        backend: 'NestJS + TypeScript + Prisma\nREST API modular, Redis cache, JWT auth, WebSockets, Swagger docs',
        backendReason: 'NestJS proporciona una arquitectura modular similar a la que usamos en el frontend. TypeScript compartido reduce el context switching.',
        database: 'PostgreSQL + Redis\nPrisma ORM, migraciones automatizadas, caché de consultas, sesiones distribuidas',
        databaseReason: 'PostgreSQL es la base de datos relacional más madura y con mejor soporte para features modernos. Redis complementa para caché.',
        infrastructure: 'AWS ECS + RDS + CloudFront\nDocker containers, CI/CD GitHub Actions, monitoreo CloudWatch, auto-scaling',
        infraReason: 'AWS ofrece el ecosistema más completo. ECS simplifica la orquestación sin la complejidad de Kubernetes.',
        reasoning: 'Stack recomendado para proyectos web modernos que requieren escalabilidad, mantenibilidad y time-to-market rápido.',
      },
      {
        name: 'Stack Serverless (Vercel + AWS Lambda)',
        frontend: 'Next.js 14 + TailwindCSS\nHosteado en Vercel, ISR, Edge Functions, Analytics incluido',
        frontendReason: 'Vercel es la plataforma óptima para Next.js. Edge Functions permiten lógica en el edge. ISR optimiza el rendimiento.',
        backend: 'AWS Lambda + API Gateway + TypeScript\nServerless functions, DynamoDB, SQS para colas, Cognito para auth',
        backendReason: 'Arquitectura serverless elimina la gestión de servidores. Pago por uso. Escalabilidad automática infinita.',
        database: 'DynamoDB + ElastiCache\nDocumentos flexibles, índices secundarios, streams para eventos en tiempo real',
        databaseReason: 'DynamoDB se integra nativamente con el ecosistema serverless de AWS. Sin gestión de servidores.',
        infrastructure: 'Vercel + AWS Lambda + DynamoDB\nTerraform para IaC, CloudFront CDN, CloudWatch logs, X-Ray tracing',
        infraReason: 'Infraestructura 100% serverless. Sin servidores que administrar. Facturación por uso real.',
        reasoning: 'Ideal para equipos que priorizan escalabilidad automática y mínimo mantenimiento de infraestructura. Mayor costo por request pero menor costo fijo.',
      },
    ]

    const index = isAlternative ? 1 : 0
    const opt = options[index]

    const lastVersion = await this.architectureService.findLatest(projectId)
    const existingName = lastVersion?.name || ''

    if (isAlternative) {
      const name = existingName === options[0].name ? options[1].name : `Variante ${(lastVersion?.version || 0) + 1}`
      return this.architectureService.create({
        projectId, name,
        frontend: opt.frontend, frontendReason: opt.frontendReason,
        backend: opt.backend, backendReason: opt.backendReason,
        database: opt.database, databaseReason: opt.databaseReason,
        infrastructure: opt.infrastructure, infraReason: opt.infraReason,
        reasoning: opt.reasoning,
      })
    }

    return this.architectureService.create({
      projectId, name: opt.name,
      frontend: opt.frontend, frontendReason: opt.frontendReason,
      backend: opt.backend, backendReason: opt.backendReason,
      database: opt.database, databaseReason: opt.databaseReason,
      infrastructure: opt.infrastructure, infraReason: opt.infraReason,
      reasoning: opt.reasoning,
    })
  }

  async estimateCosts(projectId: string) {
    const requirements = await this.requirementsService.findByProject(projectId)
    const architectures = await this.architectureService.findByProject(projectId)
    const architecture = architectures[0]

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${AI_ENGINE_URL}/api/financial`, {
          project_id: projectId,
          architecture: architecture || undefined,
          team_size: undefined,
          duration_months: undefined,
        }),
      )

      const data = response.data
      return this.costEstimatesService.create({
        projectId,
        developmentCost: data.development_cost || 0,
        infrastructureCost: data.infrastructure_cost || 0,
        maintenanceCost: data.maintenance_cost || 0,
        confidenceScore: 0.75,
        assumptions: JSON.stringify(data.assumptions || []),
      })
    } catch {
      this.logger.warn('AI Engine no disponible para costos, usando fallback')
      return this.costEstimatesService.create({
        projectId,
        developmentCost: 180000,
        infrastructureCost: 36000,
        maintenanceCost: 48000,
        confidenceScore: 0.7,
        assumptions: JSON.stringify([
          'Equipo de 6-8 desarrolladores senior',
          'Duración estimada de 5-6 meses',
          'Infraestructura en AWS',
          'Costos en USD',
        ]),
      })
    }
  }

  async generateReport(projectId: string) {
    const requirements = await this.requirementsService.findByProject(projectId)
    const architectures = await this.architectureService.findByProject(projectId)
    const costs = await this.costEstimatesService.findByProject(projectId)

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${AI_ENGINE_URL}/api/report`, {
          project_id: projectId,
          requirements: requirements.map((r: any) => r.content),
          architecture: architectures[0] || undefined,
          financial: costs[0] || undefined,
          risk: undefined,
        }),
      )

      const content = response.data?.report || 'Reporte generado por Nexora AI.'
      return this.reportsService.create({ projectId, content })
    } catch {
      this.logger.warn('AI Engine no disponible para reportes, usando fallback')
      const content = this.buildFallbackReport(projectId, requirements, architectures[0], costs[0])
      return this.reportsService.create({ projectId, content })
    }
  }

  async assessRisks(projectId: string) {
    const requirements = await this.requirementsService.findByProject(projectId)
    const architectures = await this.architectureService.findByProject(projectId)

    let data: any
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${AI_ENGINE_URL}/api/risk`, {
          project_id: projectId,
          requirements: requirements.map((r: any) => r.content),
          architecture: architectures[0] || undefined,
        }),
      )
      data = response.data
    } catch {
      data = {
        overall: 'medium',
        technical_complexity: { level: 'medium', reason: 'Tecnologías estándar del mercado', recommendation: 'Evaluar necesidades específicas' },
        security: { level: 'low', reason: 'Autenticación JWT y HTTPS estándar', recommendation: 'Implementar OWASP guidelines' },
        dependencies: { level: 'medium', reason: 'Dependencias de terceros', recommendation: 'Auditar librerías críticas' },
        scalability: { level: 'medium', reason: 'Escalabilidad horizontal posible', recommendation: 'Planificar load testing' },
      }
    }

    await this.riskService.create({
      projectId,
      overall: data.overall || 'medium',
      technicalComplexity: data.technical_complexity?.level || 'medium',
      security: data.security?.level || 'low',
      dependencies: data.dependencies?.level || 'medium',
      scalability: data.scalability?.level || 'medium',
      details: JSON.stringify(data),
    })

    return { success: true, data }
  }

  async checkHealth(): Promise<{ available: boolean; message: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${AI_ENGINE_URL}/api/health`, { timeout: 5000 }),
      )
      return { available: true, message: 'AI Engine disponible' }
    } catch {
      return { available: false, message: 'AI Engine no disponible, usando respuestas por defecto' }
    }
  }

  private getFallbackResponse(message: string): string {
    const lower = message.toLowerCase()
    if (lower.includes('arquitectura') || lower.includes('architecture')) {
      return this.getArchitectureFallback()
    }
    if (lower.includes('costo') || lower.includes('cost') || lower.includes('presupuesto') || lower.includes('budget')) {
      return this.getCostFallback()
    }
    if (lower.includes('riesgo') || lower.includes('risk')) {
      return this.getRiskFallback()
    }
    return this.getDefaultFallback()
  }

  private getArchitectureFallback(): string {
    return `**Arquitectura Recomendada**\n\nBasado en los requerimientos, recomiendo:\n\n**Frontend:** Next.js 14 + TypeScript + TailwindCSS\n- 4 desarrolladores senior (~12 semanas)\n\n**Backend:** NestJS + TypeScript\n- 3 desarrolladores senior (~16 semanas)\n\n**Base de Datos:** PostgreSQL + Prisma ORM\n- 1 DBA (~4 semanas)\n\n**Infraestructura:** Docker + AWS ECS\n- DevOps dedicado\n\n¿Te gustaría que profundice en alguna capa específica?`
  }

  private getCostFallback(): string {
    return `**Estimación de Costos**\n\n**Desarrollo:** $180,000 - $240,000\n**Infraestructura:** $2,500 - $4,000/mes\n**Mantenimiento:** $36,000 - $48,000/año\n**TCO Año 1:** $246,000 - $340,000\n\n**Supuestos:**\n- Desarrolladores senior ($80-120/hr)\n- Cloud AWS\n- Equipo de 6-8 personas\n- 5-6 meses de desarrollo`
  }

  private getRiskFallback(): string {
    return `**Evaluación de Riesgos**\n\n**Complejidad Técnica:** Media\n**Seguridad:** Baja\n**Dependencias:** Media\n**Escalabilidad:** Media\n\n**Recomendaciones:**\n1. Implementar CI/CD desde el día 1\n2. Usar feature flags para despliegues graduales\n3. Planificar load testing en el mes 3`
  }

  private getDefaultFallback(): string {
    return `He analizado tu mensaje. Para ayudarte mejor, puedo:\n\n1️⃣ **Generar una arquitectura** detallada\n2️⃣ **Estimar costos** de desarrollo e infraestructura\n3️⃣ **Evaluar riesgos** técnicos y de seguridad\n4️⃣ **Generar un reporte** técnico profesional\n\n¿Qué te gustaría explorar?`
  }

  private buildFallbackReport(projectId: string, requirements: any[], architecture: any, cost: any): string {
    const reqText = requirements.map((r) => `- ${r.content.substring(0, 100)}...`).join('\n')
    return `# Propuesta Técnica - Nexora\n\n## Resumen Ejecutivo\nEste documento describe la arquitectura, costos y riesgos del proyecto.\n\n## Requerimientos\n${reqText || 'No especificados'}\n\n## Arquitectura\n${architecture ? `**Frontend:** ${architecture.frontend}\n**Backend:** ${architecture.backend}\n**Base de Datos:** ${architecture.database}\n**Infraestructura:** ${architecture.infrastructure}` : 'Por definir'}\n\n## Costos Estimados\n${cost ? `**Desarrollo:** $${cost.developmentCost?.toLocaleString()}\n**Infraestructura:** $${cost.infrastructureCost?.toLocaleString()}/año\n**Mantenimiento:** $${cost.maintenanceCost?.toLocaleString()}/año` : 'Por calcular'}\n\n## Riesgos\n- **Complejidad Técnica:** Media\n- **Seguridad:** Baja\n- **Escalabilidad:** Media\n\n## Próximos Pasos\n1. Revisar y ajustar requerimientos\n2. Validar arquitectura propuesta\n3. Iniciar fase de desarrollo`
  }
}
