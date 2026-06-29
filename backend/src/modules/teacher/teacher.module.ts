import { Module } from '@nestjs/common';
import { TeacherDashboardService } from './teacher.service';
import { TeacherController } from './teacher.controller';

@Module({
  controllers: [TeacherController],
  providers: [TeacherDashboardService],
  exports: [TeacherDashboardService],
})
export class TeacherModule {}
