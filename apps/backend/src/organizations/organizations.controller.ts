import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common'
import { OrganizationsService } from './organizations.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../common/guards/roles.guard'
import { Roles } from '../common/decorators/roles.decorator'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { CreateOrganizationDto } from './dto/create-organization.dto'
import { UpdateOrganizationDto } from './dto/update-organization.dto'
import { AddMemberDto } from './dto/add-member.dto'
import { UpdateMemberRoleDto } from './dto/update-member-role.dto'

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private organizationsService: OrganizationsService) {}

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.organizationsService.findAll(userId)
  }

  @Get(':id')
  findById(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.organizationsService.findById(id, userId)
  }

  @Post()
  create(@Body() dto: CreateOrganizationDto, @CurrentUser('id') userId: string) {
    return this.organizationsService.create(dto, userId)
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('owner', 'admin')
  update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto, @CurrentUser() user: any) {
    return this.organizationsService.update(id, user.id, dto)
  }

  @Get(':id/stats')
  getStats(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.organizationsService.getStats(id, userId)
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.organizationsService.getMembers(id, userId)
  }

  @Post(':id/members')
  @UseGuards(RolesGuard)
  @Roles('owner', 'admin')
  addMember(@Param('id') id: string, @Body() dto: AddMemberDto, @CurrentUser() user: any) {
    return this.organizationsService.addMember(id, user.id, dto)
  }

  @Patch(':id/members')
  @UseGuards(RolesGuard)
  @Roles('owner')
  updateMemberRole(@Param('id') id: string, @Body() dto: UpdateMemberRoleDto, @CurrentUser() user: any) {
    return this.organizationsService.updateMemberRole(id, user.id, dto)
  }

  @Delete(':id/members/:memberId')
  @UseGuards(RolesGuard)
  @Roles('owner', 'admin')
  removeMember(@Param('id') id: string, @Param('memberId') memberId: string, @CurrentUser() user: any) {
    return this.organizationsService.removeMember(id, user.id, memberId)
  }
}
