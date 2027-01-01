import { Controller, Post, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard, RolesGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Post()
  @Roles(Role.STUDENT)
  @ApiOperation({ summary: 'Create a booking' })
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user bookings' })
  findAll(@CurrentUser('sub') userId: string, @CurrentUser('role') role: Role) {
    return this.bookingsService.findByUser(userId, role);
  }

  @Patch(':id/confirm')
  @Roles(Role.TEACHER)
  @ApiOperation({ summary: 'Confirm booking (teacher)' })
  confirm(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.updateStatus(id, userId, 'CONFIRMED');
  }

  @Patch(':id/reject')
  @Roles(Role.TEACHER)
  @ApiOperation({ summary: 'Reject booking (teacher)' })
  reject(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.updateStatus(id, userId, 'REJECTED');
  }

  @Patch(':id/cancel')
  @Roles(Role.STUDENT, Role.TEACHER)
  @ApiOperation({ summary: 'Cancel booking' })
  cancel(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    return this.bookingsService.cancel(id, userId, role);
  }
}
