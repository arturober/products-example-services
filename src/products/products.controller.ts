import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  ValidationPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { Product } from '../entity/product.entity';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private configService: ConfigService,
  ) {}

  private formatImageUrl(req: Request, imageUrl: string): string {
    if (!imageUrl) {
      return imageUrl;
    }
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    const basePath = this.configService.get<string>('basePath') || '';
    const normalizedBasePath = basePath
      ? basePath.endsWith('/')
        ? basePath
        : `${basePath}/`
      : '';
    const cleanImagePath = imageUrl.startsWith('/')
      ? imageUrl.slice(1)
      : imageUrl;
    return `${req.protocol}://${req.headers.host}/${normalizedBasePath}${cleanImagePath}`;
  }

  @Get('')
  async getProducts(
    @Req() req: Request,
    @Query('search') search?: string,
  ): Promise<{ products: Product[] }> {
    const products = await this.productsService.getProducts(search);
    return {
      products: products.map((p) => {
        const copy = { ...p };
        copy.imageUrl = this.formatImageUrl(req, p.imageUrl);
        return copy;
      }),
    };
  }

  @Get(':id')
  async getProduct(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
  ): Promise<{ product: Product }> {
    const product = await this.productsService.getProduct(id);
    const copy = { ...product };
    copy.imageUrl = this.formatImageUrl(req, product.imageUrl);
    return { product: copy };
  }

  @Post('')
  async postProduct(
    @Body(new ValidationPipe({ transform: true })) prodDto: CreateProductDto,
    @Req() req: Request,
  ): Promise<{ product: Product }> {
    const product = await this.productsService.insertProduct(prodDto);
    const copy = { ...product };
    copy.imageUrl = this.formatImageUrl(req, product.imageUrl);
    return { product: copy };
  }

  @Put(':id')
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ValidationPipe({ transform: true })) prodDto: CreateProductDto,
    @Req() req: Request,
  ): Promise<{ product: Product }> {
    const product = await this.productsService.updateProduct(id, prodDto);
    const copy = { ...product };
    copy.imageUrl = this.formatImageUrl(req, product.imageUrl);
    return { product: copy };
  }

  @Delete(':id')
  @HttpCode(204)
  async removeProduct(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.productsService.deleteProduct(id);
  }

  @Put(':id/rating')
  async updateRating(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ValidationPipe({ transform: true })) rating: UpdateRatingDto,
  ): Promise<{ rating: number }> {
    await this.productsService.updateRating(id, rating);
    return { rating: rating.rating };
  }
}
