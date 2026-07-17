import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common'
import { RiskService } from './risk.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@Controller('risks')
@UseGuards(JwtAuthGuard)
export class RiskController {
  constructor(private riskService: RiskService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.riskService.findByProject(projectId)
  }

  @Post()
  create(@Body() body: {
    projectId: string
    overall: string
    technicalComplexity: string
    security: string
    dependencies: string
    scalability: string
    details?: string
  }) {
    return this.riskService.create(body)
  }
}
