import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class CostEstimatesService {
  constructor(private prisma: PrismaService) {}

  async findByProject(projectId: string) {
    return this.prisma.costEstimate.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findById(id: string) {
    const estimate = await this.prisma.costEstimate.findUnique({ where: { id } })
    if (!estimate) throw new NotFoundException('Cost estimate not found')
    return estimate
  }

  async create(data: {
    projectId: string
    developmentCost: number
    infrastructureCost: number
    maintenanceCost: number
    confidenceScore: number
    assumptions?: string
  }) {
    return this.prisma.costEstimate.create({
      data: {
        ...data,
        assumptions: data.assumptions || '{}',
      },
    })
  }
}
