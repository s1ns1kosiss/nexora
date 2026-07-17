import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common'
import { CostEstimatesService } from './cost-estimates.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@Controller('cost-estimates')
@UseGuards(JwtAuthGuard)
export class CostEstimatesController {
  constructor(private costEstimatesService: CostEstimatesService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.costEstimatesService.findByProject(projectId)
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.costEstimatesService.findById(id)
  }

  @Post()
  create(@Body() body: {
    projectId: string
    developmentCost: number
    infrastructureCost: number
    maintenanceCost: number
    confidenceScore: number
    assumptions?: string
  }) {
    return this.costEstimatesService.create(body)
  }
}
