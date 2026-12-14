import { EntityManager, EntityRepository } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ImageService } from '../commons/image/image.service';
import { Product } from '../entity/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: EntityRepository<Product>,
    private readonly em: EntityManager,
    private imgService: ImageService,
  ) {}

  getProducts(search?: string): Promise<Product[]> {
    const term = search?.trim();
    if (term) {
      return this.productRepo.find({
        description: { $like: `%${term}%` },
      });
    }
    return this.productRepo.findAll();
  }

  async getProduct(id: number) {
    const prod = await this.productRepo.findOne(id);
    if (!prod) {
      throw new NotFoundException({
        status: 404,
        error: 'Product not found',
      });
    }
    return prod;
  }

  async insertProduct(prodDto: CreateProductDto) {
    const prod = Product.fromDto(prodDto);
    prod.imageUrl = await this.imgService.saveImage('', prod.imageUrl);
    await this.em.persist(prod).flush();
    return prod;
  }

  async updateProduct(id: number, prodDto: CreateProductDto) {
    const prod = await this.productRepo.findOne(id);
    if (!prod) {
      throw new NotFoundException({
        status: 404,
        error: 'Product not found',
      });
    }
    if (!prodDto.imageUrl.startsWith('http')) {
      prod.imageUrl = await this.imgService.saveImage('', prodDto.imageUrl);
    }
    prod.description = prodDto.description;
    prod.price = prodDto.price;
    await this.em.flush();
    return prod;
  }

  async deleteProduct(id: number) {
    const prod = await this.productRepo.findOne(id);
    if (!prod) {
      throw new NotFoundException({
        status: 404,
        error: 'Product not found',
      });
    }
    await this.em.remove(prod).flush();
  }

  async updateRating(id: number, rating: UpdateRatingDto) {
    const prod = await this.productRepo.findOne(id);
    if (!prod) {
      throw new NotFoundException({
        status: 404,
        error: 'Product not found',
      });
    }
    prod.rating = rating.rating;
    await this.em.flush();
  }
}
