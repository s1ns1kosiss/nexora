import { IsString } from 'class-validator'

export class CreateRequirementDto {
  @IsString()
  projectId: string

  @IsString()
  content: string
}
