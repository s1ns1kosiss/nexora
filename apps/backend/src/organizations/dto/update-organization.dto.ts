import { IsString, IsOptional, IsEnum } from 'class-validator'

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @IsEnum(['free', 'starter', 'professional', 'enterprise'])
  plan?: string
}
