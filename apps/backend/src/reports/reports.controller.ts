import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common'
import { ReportsService } from './reports.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.reportsService.findByProject(projectId)
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.reportsService.findById(id)
  }

  @Post()
  create(@Body() body: { projectId: string; content: string }) {
    return this.reportsService.create(body)
  }
}
