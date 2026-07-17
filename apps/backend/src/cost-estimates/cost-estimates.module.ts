import { Module } from '@nestjs/common'
import { CostEstimatesService } from './cost-estimates.service'
import { CostEstimatesController } from './cost-estimates.controller'

@Module({
  controllers: [CostEstimatesController],
  providers: [CostEstimatesService],
  exports: [CostEstimatesService],
})
export class CostEstimatesModule {}
