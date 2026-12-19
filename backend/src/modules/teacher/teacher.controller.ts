import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { TeacherDashboardService } from './teacher.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards/auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateTeacherProfileDto } from './dto/update-teacher-profile.dto';
import { UpdateTeacherScheduleDto } from './dto/update-teacher-schedule.dto';

@ApiTags('Teacher')
@Controller('teacher')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.TEACHER)
@ApiBearerAuth()
export class TeacherController {
  constructor(private teacherService: TeacherDashboardService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get teacher dashboard' })
  getDashboard(@CurrentUser('sub') userId: string) {
    return this.teacherService.getDashboard(userId);
  }

  @Get('schedule')
  @ApiOperation({ summary: 'Get teacher schedule' })
  getSchedule(@CurrentUser('sub') userId: string) {
    return this.teacherService.getSchedule(userId);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get teacher profile' })
  getProfile(@CurrentUser('sub') userId: string) {
    return this.teacherService.getProfile(userId);
  }

  @Patch('schedule')
  @ApiOperation({ summary: 'Update teacher schedule' })
  updateSchedule(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateTeacherScheduleDto,
  ) {
    return this.teacherService.updateSchedule(userId, dto.schedules);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update teacher profile' })
  updateProfile(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateTeacherProfileDto,
  ) {
    return this.teacherService.updateProfile(userId, dto);
  }
}
