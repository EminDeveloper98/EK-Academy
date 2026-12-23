import { Controller, Get, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards/auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { GetAdminTeachersDto, GetAdminUsersDto, UpdateAdminUserDto } from './dto/admin.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard' })
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  getUsers(@Query() dto: GetAdminUsersDto) {
    return this.adminService.getUsers(dto);
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Update user' })
  updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateAdminUserDto,
    @CurrentUser('sub') actorId: string,
  ) {
    return this.adminService.updateUser(id, dto, actorId);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete user' })
  deleteUser(@Param('id') id: string, @CurrentUser('sub') actorId: string) {
    return this.adminService.deleteUser(id, actorId);
  }

  @Get('teachers')
  @ApiOperation({ summary: 'Get all teachers' })
  getTeachers(@Query() dto: GetAdminTeachersDto) {
    return this.adminService.getTeachers(dto);
  }

  @Patch('teachers/:id/approve')
  @ApiOperation({ summary: 'Approve teacher' })
  approveTeacher(@Param('id') id: string) {
    return this.adminService.approveTeacher(id);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'Get all reviews' })
  getReviews() {
    return this.adminService.getReviews();
  }

  @Patch('reviews/:id/toggle')
  @ApiOperation({ summary: 'Toggle review visibility' })
  toggleReview(@Param('id') id: string) {
    return this.adminService.toggleReviewVisibility(id);
  }
}
