import { ApiProperty } from '@nestjs/swagger';
import { LessonStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateLessonStatusDto {
  @ApiProperty({ enum: LessonStatus })
  @IsEnum(LessonStatus)
  status!: LessonStatus;
}
