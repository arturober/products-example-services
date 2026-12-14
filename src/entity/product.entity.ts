import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';
import { CreateProductDto } from '../products/dto/create-product.dto';

@Entity()
export class Product {
  @PrimaryKey({ type: 'number', autoincrement: true })
  id: number;

  @Property({ type: 'string', length: 200 })
  description: string;

  @Property({ type: 'string', length: 200, fieldName: 'imageUrl' })
  imageUrl: string;

  @Property({ type: 'number', default: 0 })
  rating?: number;

  @Property({ type: 'decimal', precision: 8, scale: 2 })
  price: number;

  @Property({ type: 'datetime', defaultRaw: 'CURRENT_TIMESTAMP' })
  available: Date;

  static fromDto(createProdDto: CreateProductDto): Product {
    const post = new Product();
    return Object.assign(post, createProdDto);
  }
}
