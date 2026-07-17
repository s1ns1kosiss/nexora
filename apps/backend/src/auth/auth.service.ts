import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } })
    if (existing) {
      throw new ConflictException('Email already registered')
    }

    const passwordHash = await bcrypt.hash(dto.password, 10)

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
      },
    })

    const organization = await this.prisma.organization.create({
      data: {
        name: dto.organizationName,
        plan: 'free',
      },
    })

    await this.prisma.membership.create({
      data: {
        userId: user.id,
        organizationId: organization.id,
        role: 'owner',
      },
    })

    const token = this.jwtService.sign({ sub: user.id, email: user.email })

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
      organization: { id: organization.id, name: organization.name, plan: organization.plan, createdAt: organization.createdAt.toISOString() },
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } })
    if (!user) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash)
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const membership = await this.prisma.membership.findFirst({
      where: { userId: user.id },
      include: { organization: true },
    })

    const token = this.jwtService.sign({ sub: user.id, email: user.email })

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() },
      organization: membership ? {
        id: membership.organization.id,
        name: membership.organization.name,
        plan: membership.organization.plan,
        createdAt: membership.organization.createdAt.toISOString(),
      } : null,
    }
  }

  async validateUser(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    })
  }
}
