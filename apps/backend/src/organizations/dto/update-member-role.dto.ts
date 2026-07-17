import { IsString, IsEnum } from 'class-validator'

export class UpdateMemberRoleDto {
  @IsString()
  userId: string

  @IsEnum(['admin', 'member', 'viewer'])
  role: string
}
