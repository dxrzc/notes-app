import { Body, Controller, Get, Post } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiCreatedResponse,
    ApiOkResponse,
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

    @Get()
    @ApiOkResponse({ type: [CategoryEntity], description: 'List of user categories' })
    findAll(@GetUser('id') userId: string): Promise<CategoryEntity[]> {
        return this.categoriesService.findByUser(userId);
    }

    @Post()
    @ApiCreatedResponse({ type: CategoryEntity, description: 'Category created successfully' })
    createCategory(
        @GetUser('id') userId: string,
        @Body() createCategoryDto: CreateCategoryDto,
    ): Promise<CategoryEntity> {
        return this.categoriesService.createCategory(userId, createCategoryDto);
    }
}
