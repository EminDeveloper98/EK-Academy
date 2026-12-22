import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { StudentService } from './student.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards/auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { GetStudentLessonsDto } from './dto/get-student-lessons.dto';

@ApiTags('Student')
@Controller('student')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STUDENT)
@ApiBearerAuth()
export class StudentController {
  constructor(private studentService: StudentService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get student dashboard' })
  getDashboard(@CurrentUser('sub') userId: string) {
    return this.studentService.getDashboard(userId);
  }

  @Get('lessons')
  @ApiOperation({ summary: 'Get student lessons' })
  getLessons(@CurrentUser('sub') userId: string, @Query() query: GetStudentLessonsDto) {
    return this.studentService.getLessons(userId, query.status);
  }
}
