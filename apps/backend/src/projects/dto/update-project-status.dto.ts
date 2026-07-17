import { IsEnum } from 'class-validator'

export class UpdateProjectStatusDto {
  @IsEnum(['draft', 'in_analysis', 'completed', 'archived'])
  status: string
}
