import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'
import { UpdateProjectStatusDto } from './dto/update-project-status.dto'

const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['in_analysis'],
  in_analysis: ['completed', 'draft'],
  completed: ['archived', 'in_analysis'],
  archived: ['draft'],
}

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll(organizationId: string, userId: string) {
    await this.verifyMembership(organizationId, userId)
    return this.prisma.project.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        _count: { select: { requirements: true, architectures: true, reports: true } },
      },
    })
  }

  async findById(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        _count: { select: { requirements: true, architectures: true, reports: true } },
      },
    })
    if (!project) throw new NotFoundException('Proyecto no encontrado')
    await this.verifyMembership(project.organizationId, userId)
    return project
  }

  async create(data: CreateProjectDto, userId: string) {
    await this.verifyMembership(data.organizationId, userId)

    const existing = await this.prisma.project.findFirst({
      where: { organizationId: data.organizationId, name: data.name, status: { not: 'archived' } },
    })
    if (existing) throw new BadRequestException('Ya existe un proyecto activo con ese nombre')

    return this.prisma.project.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description || '',
        status: 'draft',
        createdById: userId,
      },
      include: { createdBy: { select: { id: true, name: true, email: true } } },
    })
  }

  async update(id: string, data: UpdateProjectDto, userId: string) {
    const project = await this.findById(id, userId)
    if (project.status === 'archived') {
      throw new BadRequestException('No puedes modificar un proyecto archivado')
    }
    return this.prisma.project.update({ where: { id }, data })
  }

  async updateStatus(id: string, data: UpdateProjectStatusDto, userId: string) {
    const project = await this.findById(id, userId)

    const allowed = VALID_TRANSITIONS[project.status]
    if (!allowed || !allowed.includes(data.status)) {
      throw new BadRequestException(
        `Transición inválida: ${project.status} → ${data.status}. ` +
        `Transiciones permitidas: ${allowed?.join(', ') || 'ninguna'}`,
      )
    }

    if (data.status === 'completed' && project.complexityScore === 0) {
      const requirements = await this.prisma.requirement.findMany({ where: { projectId: id } })
      if (requirements.length > 0) {
        const avgLength = requirements.reduce((sum, r) => sum + r.content.length, 0) / requirements.length
        const complexity = Math.min(10, Math.round((avgLength / 500 + requirements.length) * 10) / 10)
        await this.prisma.project.update({ where: { id }, data: { complexityScore: complexity } })
      }
    }

    return this.prisma.project.update({
      where: { id },
      data: { status: data.status },
    })
  }

  async remove(id: string, userId: string) {
    const project = await this.findById(id, userId)
    if (project.status !== 'archived' && project.status !== 'draft') {
      throw new BadRequestException('Solo se pueden eliminar proyectos en estado draft o archivado')
    }
    await this.prisma.project.delete({ where: { id } })
  }

  async getStats(organizationId: string, userId: string) {
    await this.verifyMembership(organizationId, userId)

    const [total, byStatus, avgComplexity] = await Promise.all([
      this.prisma.project.count({ where: { organizationId } }),
      this.prisma.project.groupBy({ by: ['status'], where: { organizationId }, _count: true }),
      this.prisma.project.aggregate({ where: { organizationId }, _avg: { complexityScore: true } }),
    ])

    return { total, byStatus, avgComplexity: avgComplexity._avg.complexityScore || 0 }
  }

  private async verifyMembership(organizationId: string, userId: string) {
    const membership = await this.prisma.membership.findUnique({
      where: { userId_organizationId: { userId, organizationId } },
    })
    if (!membership) throw new ForbiddenException('No eres miembro de esta organización')
  }
}
