import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10)

  const user = await prisma.user.upsert({
    where: { email: 'demo@nexora.ai' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@nexora.ai',
      passwordHash,
    },
  })

  const org = await prisma.organization.upsert({
    where: { id: 'demo-org' },
    update: {},
    create: {
      id: 'demo-org',
      name: 'Demo Organization',
      plan: 'professional',
    },
  })

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: user.id, organizationId: org.id } },
    update: {},
    create: {
      userId: user.id,
      organizationId: org.id,
      role: 'owner',
    },
  })

  const project = await prisma.project.upsert({
    where: { id: 'demo-project' },
    update: {},
    create: {
      id: 'demo-project',
      organizationId: org.id,
      name: 'E-commerce Platform',
      description: 'A modern e-commerce platform with real-time inventory management, payment processing, and multi-vendor support.',
      status: 'completed',
      complexityScore: 7.5,
      createdById: user.id,
    },
  })

  const conversation = await prisma.conversation.upsert({
    where: { id: 'demo-conversation' },
    update: {},
    create: {
      id: 'demo-conversation',
      projectId: project.id,
    },
  })

  console.log('Seed data created successfully')
  console.log({ email: 'demo@nexora.ai', password: 'password123' })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
