import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common'
import { RequirementsService } from './requirements.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { CreateRequirementDto } from './dto/create-requirement.dto'
import { UpdateAnalysisDto } from './dto/update-analysis.dto'

@Controller('requirements')
@UseGuards(JwtAuthGuard)
export class RequirementsController {
  constructor(private requirementsService: RequirementsService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.requirementsService.findByProject(projectId)
  }

  @Get('project/:projectId/summary')
  getSummary(@Param('projectId') projectId: string) {
    return this.requirementsService.getSummary(projectId)
  }

  @Get('project/:projectId/latest-analysis')
  getLatestAnalysis(@Param('projectId') projectId: string) {
    return this.requirementsService.getLatestAnalysis(projectId)
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.requirementsService.findById(id)
  }

  @Post()
  create(@Body() dto: CreateRequirementDto) {
    return this.requirementsService.create(dto)
  }

  @Post('batch')
  createBatch(@Body() body: { projectId: string; contents: string[] }) {
    return this.requirementsService.createBatch(body.projectId, body.contents)
  }

  @Patch(':id/analysis')
  updateAnalysis(@Param('id') id: string, @Body() dto: UpdateAnalysisDto) {
    return this.requirementsService.updateAnalysis(id, dto)
  }
}
