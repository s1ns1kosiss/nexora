import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common'
import { ConversationsService } from './conversations.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private conversationsService: ConversationsService) {}

  @Get('project/:projectId')
  findByProject(@Param('projectId') projectId: string) {
    return this.conversationsService.findByProject(projectId)
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.conversationsService.findById(id)
  }

  @Post()
  create(@Body() body: { projectId: string }) {
    return this.conversationsService.create(body.projectId)
  }

  @Post(':id/messages')
  addMessage(@Param('id') id: string, @Body() body: { role: string; content: string }) {
    return this.conversationsService.addMessage(id, body.role, body.content)
  }
}
