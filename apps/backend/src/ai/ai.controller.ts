import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common'
import { AiService } from './ai.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('health')
  async health() {
    return this.aiService.checkHealth()
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects/:id/conversation')
  async conversation(
    @Param('id') projectId: string,
    @Body() body: { message: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.aiService.converse(projectId, body.message, userId)
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects/:id/architecture')
  async generateArchitecture(@Param('id') projectId: string) {
    return this.aiService.generateArchitecture(projectId)
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects/:id/architecture/variant')
  async generateArchitectureVariant(@Param('id') projectId: string) {
    return this.aiService.generateArchitectureV2(projectId)
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects/:id/costs')
  async estimateCosts(@Param('id') projectId: string) {
    return this.aiService.estimateCosts(projectId)
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects/:id/risks')
  async assessRisks(@Param('id') projectId: string) {
    return this.aiService.assessRisks(projectId)
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects/:id/report')
  async generateReport(@Param('id') projectId: string) {
    return this.aiService.generateReport(projectId)
  }

  @UseGuards(JwtAuthGuard)
  @Get('projects/:id/analysis')
  async fullAnalysis(@Param('id') projectId: string) {
    const [architecture, costs, risks, report] = await Promise.all([
      this.aiService.generateArchitecture(projectId).catch(() => null),
      this.aiService.estimateCosts(projectId).catch(() => null),
      this.aiService.assessRisks(projectId).catch(() => ({ success: true, data: null })),
      this.aiService.generateReport(projectId).catch(() => null),
    ])
    return { architecture, costs, risks: risks?.data, report }
  }
}
