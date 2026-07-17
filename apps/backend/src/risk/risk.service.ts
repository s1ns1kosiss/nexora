import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class RiskService {
  constructor(private prisma: PrismaService) {}

  async findByProject(projectId: string) {
    return this.prisma.risk.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    })
  }

  async create(data: {
    projectId: string
    overall: string
    technicalComplexity: string
    security: string
    dependencies: string
    scalability: string
    details?: string
  }) {
    return this.prisma.risk.create({ data })
  }
}
