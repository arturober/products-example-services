import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { Product } from '../entity/product.entity';

export class ProductSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const existingCount = await em.count(Product);
    if (existingCount > 0) {
      return;
    }

    const products = [
      em.create(Product, {
        description: 'X570 Motherboard',
        imageUrl: 'img/motherboard.jpg',
        price: 123.0,
        rating: 4,
        available: new Date('2020-11-26T13:32:00'),
      }),
      em.create(Product, {
        description: 'DDR4 RAM 32GB',
        imageUrl: 'img/ram.jpg',
        price: 199.95,
        rating: 3,
        available: new Date('2019-12-11T14:32:00'),
      }),
      em.create(Product, {
        description: 'SSD 256GB',
        imageUrl: 'img/ssd.jpg',
        price: 45.5,
        rating: 2,
        available: new Date('2019-12-11T14:32:00'),
      }),
      em.create(Product, {
        description: 'Hard Drive 1TB',
        imageUrl: 'img/hdd.jpg',
        price: 42.0,
        rating: 2,
        available: new Date('2019-03-02T18:00:00'),
      }),
    ];

    em.persist(products);
  }
}
