import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { OrganizationsModule } from './organizations/organizations.module'
import { ProjectsModule } from './projects/projects.module'
import { RequirementsModule } from './requirements/requirements.module'
import { ConversationsModule } from './conversations/conversations.module'
import { ArchitectureModule } from './architecture/architecture.module'
import { CostEstimatesModule } from './cost-estimates/cost-estimates.module'
import { ReportsModule } from './reports/reports.module'
import { RiskModule } from './risk/risk.module'
import { AiModule } from './ai/ai.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    ProjectsModule,
    RequirementsModule,
    ConversationsModule,
    ArchitectureModule,
    CostEstimatesModule,
    ReportsModule,
    RiskModule,
    AiModule,
  ],
})
export class AppModule {}
