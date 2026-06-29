import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TeachersService } from './teachers.service';

@ApiTags('Teachers')
@Controller('teachers')
export class TeachersController {
  constructor(private teachersService: TeachersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all teachers with filters' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('languageId') languageId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('sortBy') sortBy?: 'rating' | 'price' | 'reviews',
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('featured') featured?: string,
  ) {
    return this.teachersService.findAll({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      languageId,
      categoryId,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sortBy,
      sortOrder,
      featured: featured === 'true',
    });
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured teachers' })
  findFeatured(@Query('limit') limit?: number) {
    return this.teachersService.findFeatured(limit ? Number(limit) : 6);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get platform teacher stats' })
  getStats() {
    return this.teachersService.getStats();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get teacher by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.teachersService.findBySlug(slug);
  }
}
