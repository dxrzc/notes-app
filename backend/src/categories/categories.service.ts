import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CategoryEntity } from './entities/category.entity';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(CategoryEntity)
        private readonly categoriesRepository: Repository<CategoryEntity>,
    ) {}

    async userCategories(userId: string): Promise<CategoryEntity[]> {
        return await this.categoriesRepository.find({ where: { createdBy: userId } });
    }

    async createCategory(
        userId: string,
        createCategoryDto: CreateCategoryDto,
    ): Promise<CategoryEntity> {
        const category = this.categoriesRepository.create({
            ...createCategoryDto,
            createdBy: userId,
        });
        return await this.categoriesRepository.save(category);
    }
}
