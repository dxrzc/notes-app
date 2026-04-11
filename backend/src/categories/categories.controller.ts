import { Body, Controller, Post } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { CategoryEntity } from './entities/category.entity';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @Post()
    createCategory(
        @GetUser('id') userId: string,
        @Body() createCategoryDto: CreateCategoryDto,
    ): Promise<CategoryEntity> {
        return this.categoriesService.createCategory(userId, createCategoryDto);
    }
}
