import { Body, Controller, Post } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiCreatedResponse,
    ApiTags,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { CategoryEntity } from './entities/category.entity';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@ApiTags('Categories')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @Post()
    @ApiCreatedResponse({ type: CategoryEntity, description: 'Category created successfully' })
    createCategory(
        @GetUser('id') userId: string,
        @Body() createCategoryDto: CreateCategoryDto,
    ): Promise<CategoryEntity> {
        return this.categoriesService.createCategory(userId, createCategoryDto);
    }
}
