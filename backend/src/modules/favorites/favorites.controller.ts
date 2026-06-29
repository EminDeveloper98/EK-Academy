import { Controller, Get, Post, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Get favorites' })
  findAll(@CurrentUser('sub') userId: string) {
    return this.favoritesService.findAll(userId);
  }

  @Post(':teacherId')
  @ApiOperation({ summary: 'Add to favorites' })
  add(@CurrentUser('sub') userId: string, @Param('teacherId') teacherId: string) {
    return this.favoritesService.add(userId, teacherId);
  }

  @Delete(':teacherId')
  @ApiOperation({ summary: 'Remove from favorites' })
  remove(@CurrentUser('sub') userId: string, @Param('teacherId') teacherId: string) {
    return this.favoritesService.remove(userId, teacherId);
  }
}
