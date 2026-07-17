import { Controller, Get, Post, Param, Body, UseGuards, Query } from '@nestjs/common'
import { ArchitectureService } from './architecture.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@Controller('architectures')
@UseGuards(JwtAuthGuard)
export class ArchitectureController {
  constructor(private architectureService: ArchitectureService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.architectureService.findByProject(projectId)
  }

  @Get('project/:projectId/latest')
  findLatest(@Param('projectId') projectId: string) {
    return this.architectureService.findLatest(projectId)
  }

  @Get('project/:projectId/selected')
  findSelected(@Param('projectId') projectId: string) {
    return this.architectureService.findSelected(projectId)
  }

  @Get('compare')
  compare(@Query('projectId') projectId: string, @Query('versionA') versionA: string, @Query('versionB') versionB: string) {
    return this.architectureService.compare(projectId, parseInt(versionA), parseInt(versionB))
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.architectureService.findById(id)
  }

  @Post()
  create(@Body() body: {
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
    return this.architectureService.create(body)
  }

  @Post(':id/select')
  selectVersion(@Param('id') id: string) {
    return this.architectureService.selectVersion(id)
  }
}
