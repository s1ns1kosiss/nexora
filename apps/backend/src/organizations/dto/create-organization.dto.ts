import { IsString, IsOptional, IsEnum } from 'class-validator'

export class CreateOrganizationDto {
  @IsString()
  name: string

  @IsOptional()
  @IsEnum(['free', 'starter', 'professional', 'enterprise'])
  plan?: string = 'free'
}
