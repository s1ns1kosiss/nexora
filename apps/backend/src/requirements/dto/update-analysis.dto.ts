import { IsString } from 'class-validator'

export class UpdateAnalysisDto {
  @IsString()
  analysisResult: string
}
