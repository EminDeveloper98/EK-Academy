import { Controller, Get, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards/auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';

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
  getUsers(@Query('search') search?: string, @Query('role') role?: string) {
    return this.adminService.getUsers(search, role);
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Update user' })
  updateUser(
    @Param('id') id: string,
    @Body() body: { isActive?: boolean; role?: 'STUDENT' | 'TEACHER' | 'ADMIN' },
  ) {
    return this.adminService.updateUser(id, body);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete user' })
  deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  @Get('teachers')
  @ApiOperation({ summary: 'Get all teachers' })
  getTeachers(@Query('approved') approved?: string) {
    const isApproved = approved === 'true' ? true : approved === 'false' ? false : undefined;
    return this.adminService.getTeachers(isApproved);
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
