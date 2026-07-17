import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class ArchitectureService {
  constructor(private prisma: PrismaService) {}

  async findByProject(projectId: string) {
    return this.prisma.architecture.findMany({
      where: { projectId },
      orderBy: { version: 'desc' },
    })
  }

  async findById(id: string) {
    const architecture = await this.prisma.architecture.findUnique({ where: { id } })
    if (!architecture) throw new NotFoundException('Arquitectura no encontrada')
    return architecture
  }

  async findLatest(projectId: string) {
    return this.prisma.architecture.findFirst({
      where: { projectId },
      orderBy: { version: 'desc' },
    })
  }

  async findSelected(projectId: string) {
    return this.prisma.architecture.findFirst({
      where: { projectId, selected: true },
    })
  }

  async create(data: {
    projectId: string
    frontend: string
    frontendReason?: string
    backend: string
    backendReason?: string
    database: string
    databaseReason?: string
    infrastructure: string
    infraReason?: string
    reasoning?: string
    name?: string
  }) {
    const lastVersion = await this.prisma.architecture.findFirst({
      where: { projectId: data.projectId },
      orderBy: { version: 'desc' },
      select: { version: true },
    })

    const nextVersion = (lastVersion?.version || 0) + 1

    return this.prisma.architecture.create({
      data: {
        projectId: data.projectId,
        version: nextVersion,
        name: data.name || `Opción ${nextVersion}`,
        frontend: data.frontend,
        frontendReason: data.frontendReason || '',
        backend: data.backend,
        backendReason: data.backendReason || '',
        database: data.database,
        databaseReason: data.databaseReason || '',
        infrastructure: data.infrastructure,
        infraReason: data.infraReason || '',
        reasoning: data.reasoning || '',
        selected: nextVersion === 1,
      },
    })
  }

  async selectVersion(id: string) {
    const arch = await this.findById(id)

    await this.prisma.architecture.updateMany({
      where: { projectId: arch.projectId },
      data: { selected: false },
    })

    return this.prisma.architecture.update({
      where: { id },
      data: { selected: true },
    })
  }

  async compare(projectId: string, versionA: number, versionB: number) {
    const [archA, archB] = await Promise.all([
      this.prisma.architecture.findUnique({ where: { projectId_version: { projectId, version: versionA } } }),
      this.prisma.architecture.findUnique({ where: { projectId_version: { projectId, version: versionB } } }),
    ])

    if (!archA || !archB) {
      throw new NotFoundException('Una o ambas versiones no existen')
    }

    return {
      versionA: archA,
      versionB: archB,
      differences: {
        frontend: archA.frontend !== archB.frontend,
        backend: archA.backend !== archB.backend,
        database: archA.database !== archB.database,
        infrastructure: archA.infrastructure !== archB.infrastructure,
      },
    }
  }
}
