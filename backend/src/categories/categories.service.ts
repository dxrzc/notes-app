import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { CategoryEntity } from './entities/category.entity';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(CategoryEntity)
        private readonly categoriesRepository: Repository<CategoryEntity>,
    ) {}

    async findByUser(userId: string): Promise<CategoryEntity[]> {
        return this.categoriesRepository.find({ where: { createdBy: userId } });
    }

    /**
     * @returns Only the categories that match the provided IDs and belong to the user.
     */
    async confirmUserCategories(userId: string, categoryIds: string[]): Promise<CategoryEntity[]> {
        const categories = await this.categoriesRepository.find({
            where: { id: In(categoryIds), createdBy: userId },
        });
        return categories;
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
