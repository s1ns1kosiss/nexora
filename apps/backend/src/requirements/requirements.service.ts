import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateRequirementDto } from './dto/create-requirement.dto'
import { UpdateAnalysisDto } from './dto/update-analysis.dto'

@Injectable()
export class RequirementsService {
  constructor(private prisma: PrismaService) {}

  async findByProject(projectId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } })
    if (!project) throw new NotFoundException('Proyecto no encontrado')

    return this.prisma.requirement.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findById(id: string) {
    const requirement = await this.prisma.requirement.findUnique({ where: { id } })
    if (!requirement) throw new NotFoundException('Requerimiento no encontrado')
    return requirement
  }

  async create(data: CreateRequirementDto) {
    const project = await this.prisma.project.findUnique({ where: { id: data.projectId } })
    if (!project) throw new NotFoundException('Proyecto no encontrado')

    if (!data.content || data.content.trim().length < 10) {
      throw new BadRequestException('El requerimiento debe tener al menos 10 caracteres')
    }

    const requirement = await this.prisma.requirement.create({ data })

    await this.prisma.project.update({
      where: { id: data.projectId },
      data: { status: project.status === 'draft' ? 'in_analysis' : project.status },
    })

    return requirement
  }

  async createBatch(projectId: string, contents: string[]) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } })
    if (!project) throw new NotFoundException('Proyecto no encontrado')

    const validContents = contents.filter((c) => c.trim().length >= 10)
    if (validContents.length === 0) {
      throw new BadRequestException('No hay requerimientos válidos para crear')
    }

    const requirements = await Promise.all(
      validContents.map((content) =>
        this.prisma.requirement.create({ data: { projectId, content } }),
      ),
    )

    await this.prisma.project.update({
      where: { id: projectId },
      data: { status: project.status === 'draft' ? 'in_analysis' : project.status },
    })

    return requirements
  }

  async updateAnalysis(id: string, data: UpdateAnalysisDto) {
    const requirement = await this.findById(id)

    let parsed: any
    try {
      parsed = typeof data.analysisResult === 'string'
        ? JSON.parse(data.analysisResult)
        : data.analysisResult
    } catch {
      parsed = { raw: data.analysisResult }
    }

    const result = JSON.stringify({
      analyzedAt: new Date().toISOString(),
      projectType: parsed.projectType || parsed.project_type || null,
      modules: parsed.modules || [],
      complexity: parsed.complexity || 'medium',
      missingInformation: parsed.missingInformation || parsed.missing_information || [],
      estimatedDuration: parsed.estimatedDuration || parsed.estimated_duration || null,
      raw: typeof data.analysisResult === 'string' ? data.analysisResult : JSON.stringify(data.analysisResult),
    })

    return this.prisma.requirement.update({
      where: { id },
      data: { analysisResult: result },
    })
  }

  async getLatestAnalysis(projectId: string) {
    const requirement = await this.prisma.requirement.findFirst({
      where: { projectId, analysisResult: { not: null } },
      orderBy: { createdAt: 'desc' },
    })
    return requirement
  }

  async getSummary(projectId: string) {
    const requirements = await this.findByProject(projectId)

    const analyzed = requirements.filter((r) => r.analysisResult)
    const pending = requirements.filter((r) => !r.analysisResult)

    let avgComplexity = 'medium'
    if (analyzed.length > 0) {
      const complexities = analyzed.map((r) => {
        try {
          const parsed = JSON.parse(r.analysisResult!)
          return parsed.complexity || 'medium'
        } catch { return 'medium' }
      })
      const scores = { low: 1, medium: 2, high: 3, critical: 4 }
      const avg = complexities.reduce((sum, c) => sum + (scores[c as keyof typeof scores] || 2), 0) / complexities.length
      avgComplexity = avg <= 1.5 ? 'low' : avg <= 2.5 ? 'medium' : avg <= 3.5 ? 'high' : 'critical'
    }

    return {
      total: requirements.length,
      analyzed: analyzed.length,
      pending: pending.length,
      averageComplexity: avgComplexity,
    }
  }
}
