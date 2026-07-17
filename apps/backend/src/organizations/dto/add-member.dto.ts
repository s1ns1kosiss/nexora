import { IsString, IsEnum } from 'class-validator'

export class AddMemberDto {
  @IsString()
  userId: string

  @IsEnum(['owner', 'admin', 'member', 'viewer'])
  role: string
}
