import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { CommonsModule } from '../commons/commons.module';
import { Product } from '../entity/product.entity';
import { MikroOrmModule } from '@mikro-orm/nestjs';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
  imports: [CommonsModule, MikroOrmModule.forFeature([Product])],
})
export class ProductsModule {}
