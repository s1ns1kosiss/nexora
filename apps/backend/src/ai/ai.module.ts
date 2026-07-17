import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { AiService } from './ai.service'
import { AiController } from './ai.controller'
import { ConversationsModule } from '../conversations/conversations.module'
import { RequirementsModule } from '../requirements/requirements.module'
import { ArchitectureModule } from '../architecture/architecture.module'
import { CostEstimatesModule } from '../cost-estimates/cost-estimates.module'
import { ReportsModule } from '../reports/reports.module'
import { RiskModule } from '../risk/risk.module'

@Module({
  imports: [
    HttpModule.register({
      timeout: 60000,
      maxRedirects: 5,
    }),
    ConversationsModule,
    RequirementsModule,
    ArchitectureModule,
    CostEstimatesModule,
    ReportsModule,
    RiskModule,
  ],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
