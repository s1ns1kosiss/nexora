import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateOrganizationDto } from './dto/create-organization.dto'
import { UpdateOrganizationDto } from './dto/update-organization.dto'
import { AddMemberDto } from './dto/add-member.dto'
import { UpdateMemberRoleDto } from './dto/update-member-role.dto'

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.organization.findMany({
      where: { memberships: { some: { userId } } },
      include: {
        memberships: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { projects: true, memberships: true } },
      },
    })
  }

  async findById(id: string, userId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        memberships: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { projects: true, memberships: true } },
      },
    })
    if (!org) throw new NotFoundException('Organización no encontrada')

    const isMember = org.memberships.some((m) => m.userId === userId)
    if (!isMember) throw new ForbiddenException('No eres miembro de esta organización')

    return org
  }

  async create(data: CreateOrganizationDto, userId: string) {
    const existing = await this.prisma.organization.findFirst({
      where: { name: data.name, memberships: { some: { userId } } },
    })
    if (existing) throw new BadRequestException('Ya tienes una organización con ese nombre')

    return this.prisma.organization.create({
      data: {
        name: data.name,
        plan: data.plan || 'free',
        memberships: {
          create: { userId, role: 'owner' },
        },
      },
      include: { _count: { select: { memberships: true } } },
    })
  }

  async update(id: string, userId: string, data: UpdateOrganizationDto) {
    const membership = await this.getMembership(id, userId)
    if (!['owner', 'admin'].includes(membership.role)) {
      throw new ForbiddenException('No tienes permisos para actualizar la organización')
    }

    return this.prisma.organization.update({
      where: { id },
      data,
    })
  }

  async getMembers(id: string, userId: string) {
    await this.findById(id, userId)
    return this.prisma.membership.findMany({
      where: { organizationId: id },
      include: { user: { select: { id: true, name: true, email: true, createdAt: true } } },
      orderBy: { createdAt: 'asc' },
    })
  }

  async addMember(id: string, userId: string, data: AddMemberDto) {
    const membership = await this.getMembership(id, userId)
    if (!['owner', 'admin'].includes(membership.role)) {
      throw new ForbiddenException('No tienes permisos para agregar miembros')
    }

    const org = await this.prisma.organization.findUnique({ where: { id } })
    const memberCount = await this.prisma.membership.count({ where: { organizationId: id } })

    const planLimits: Record<string, number> = { free: 3, starter: 10, professional: 50, enterprise: 999 }
    const limit = planLimits[org?.plan || 'free']
    if (memberCount >= limit) {
      throw new BadRequestException(`Límite de miembros alcanzado para el plan ${org?.plan}`)
    }

    const existingMember = await this.prisma.membership.findUnique({
      where: { userId_organizationId: { userId: data.userId, organizationId: id } },
    })
    if (existingMember) throw new BadRequestException('El usuario ya es miembro de la organización')

    return this.prisma.membership.create({
      data: { userId: data.userId, organizationId: id, role: data.role },
      include: { user: { select: { id: true, name: true, email: true } } },
    })
  }

  async updateMemberRole(id: string, userId: string, data: UpdateMemberRoleDto) {
    const membership = await this.getMembership(id, userId)
    if (!['owner'].includes(membership.role)) {
      throw new ForbiddenException('Solo el propietario puede cambiar roles')
    }

    if (data.userId === userId) {
      throw new BadRequestException('No puedes cambiar tu propio rol')
    }

    const targetMembership = await this.prisma.membership.findUnique({
      where: { userId_organizationId: { userId: data.userId, organizationId: id } },
    })
    if (!targetMembership) throw new NotFoundException('Miembro no encontrado')
    if (targetMembership.role === 'owner') {
      throw new BadRequestException('No puedes cambiar el rol del propietario')
    }

    return this.prisma.membership.update({
      where: { userId_organizationId: { userId: data.userId, organizationId: id } },
      data: { role: data.role },
    })
  }

  async removeMember(id: string, userId: string, memberId: string) {
    const membership = await this.getMembership(id, userId)
    if (!['owner', 'admin'].includes(membership.role)) {
      throw new ForbiddenException('No tienes permisos para eliminar miembros')
    }

    if (memberId === userId) {
      throw new BadRequestException('No puedes eliminarte a ti mismo')
    }

    const targetMembership = await this.prisma.membership.findUnique({
      where: { userId_organizationId: { userId: memberId, organizationId: id } },
    })
    if (!targetMembership) throw new NotFoundException('Miembro no encontrado')
    if (targetMembership.role === 'owner') {
      throw new BadRequestException('No puedes eliminar al propietario')
    }

    await this.prisma.membership.delete({
      where: { userId_organizationId: { userId: memberId, organizationId: id } },
    })
  }

  async getStats(id: string, userId: string) {
    await this.findById(id, userId)

    const [projects, members, completedProjects] = await Promise.all([
      this.prisma.project.count({ where: { organizationId: id } }),
      this.prisma.membership.count({ where: { organizationId: id } }),
      this.prisma.project.count({ where: { organizationId: id, status: 'completed' } }),
    ])

    return { projects, members, completedProjects }
  }

  private async getMembership(organizationId: string, userId: string) {
    const membership = await this.prisma.membership.findUnique({
      where: { userId_organizationId: { userId, organizationId } },
    })
    if (!membership) throw new ForbiddenException('No eres miembro de esta organización')
    return membership
  }
}
