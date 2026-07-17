import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class ConversationsService {
  constructor(private prisma: PrismaService) {}

  async findByProject(projectId: string) {
    return this.prisma.conversation.findFirst({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    })
  }

  async findById(id: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    })
    if (!conversation) throw new NotFoundException('Conversation not found')
    return conversation
  }

  async create(projectId: string) {
    return this.prisma.conversation.create({
      data: { projectId },
    })
  }

  async addMessage(conversationId: string, role: string, content: string) {
    return this.prisma.message.create({
      data: { conversationId, role, content },
    })
  }
}
