import { IsString, IsOptional } from 'class-validator'

export class CreateProjectDto {
  @IsString()
  organizationId: string

  @IsString()
  name: string

  @IsOptional()
  @IsString()
  description?: string
}
