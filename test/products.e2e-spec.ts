import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as express from 'express';
import * as path from 'path';
import { AppModule } from '../src/app.module';
import { MikroORM } from '@mikro-orm/core';
import { DatabaseSeeder } from '../src/seeders/DatabaseSeeder';

describe('ProductsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use('/img', express.static(path.join(__dirname, '..', 'img')));

    const orm = app.get(MikroORM);
    await orm.schema.update();
    await orm.seeder.seed(DatabaseSeeder);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /products should return the 4 seeded products', async () => {
    const res = await request(app.getHttpServer()).get('/products').expect(200);

    expect(res.body).toHaveProperty('products');
    expect(res.body.products).toHaveLength(4);

    const descriptions = res.body.products.map((p: any) => p.description);
    expect(descriptions).toContain('X570 Motherboard');
    expect(descriptions).toContain('DDR4 RAM 32GB');
    expect(descriptions).toContain('SSD 256GB');
    expect(descriptions).toContain('Hard Drive 1TB');

    for (const prod of res.body.products) {
      expect(prod.imageUrl).toMatch(/\/img\/.+\.jpg$/);
    }
  });

  it('GET /products?search=... should filter products by description', async () => {
    const ssdRes = await request(app.getHttpServer())
      .get('/products')
      .query({ search: 'SSD' })
      .expect(200);
    expect(ssdRes.body.products).toHaveLength(1);
    expect(ssdRes.body.products[0].description).toBe('SSD 256GB');
    expect(ssdRes.body.products[0].imageUrl).toMatch(/\/img\/.+\.jpg$/);

    const motherboardRes = await request(app.getHttpServer())
      .get('/products')
      .query({ search: 'motherboard' })
      .expect(200);
    expect(motherboardRes.body.products).toHaveLength(1);
    expect(motherboardRes.body.products[0].description).toBe(
      'X570 Motherboard',
    );

    const emptyRes = await request(app.getHttpServer())
      .get('/products')
      .query({ search: 'nonexistent' })
      .expect(200);
    expect(emptyRes.body).toEqual({ products: [] });

    const allRes = await request(app.getHttpServer())
      .get('/products')
      .query({ search: '' })
      .expect(200);
    expect(allRes.body.products).toHaveLength(4);
  });

  it('GET /products/1 should return product 1', async () => {
    const res = await request(app.getHttpServer())
      .get('/products/1')
      .expect(200);

    expect(res.body).toHaveProperty('product');
    expect(res.body.product.id).toBe(1);
    expect(res.body.product.description).toBe('X570 Motherboard');
  });

  it('GET /img/motherboard.jpg should serve static image', async () => {
    const res = await request(app.getHttpServer())
      .get('/img/motherboard.jpg')
      .expect(200);

    expect(res.headers['content-type']).toMatch(/image/);
  });

  it('POST /products, PUT /products/:id, PUT /products/:id/rating, DELETE /products/:id', async () => {
    // 1. Create product
    const createRes = await request(app.getHttpServer())
      .post('/products')
      .send({
        description: 'Mechanical Keyboard RGB',
        imageUrl: 'http://example.com/keyboard.jpg',
        price: 89.99,
      })
      .expect(201);

    const createdId = createRes.body.product.id;
    expect(createdId).toBeDefined();
    expect(createRes.body.product.description).toBe('Mechanical Keyboard RGB');

    // 2. Update product
    const updateRes = await request(app.getHttpServer())
      .put(`/products/${createdId}`)
      .send({
        description: 'Wireless Mechanical Keyboard',
        imageUrl: 'http://example.com/keyboard-wireless.jpg',
        price: 99.99,
      })
      .expect(200);

    expect(updateRes.body.product.description).toBe(
      'Wireless Mechanical Keyboard',
    );

    // 3. Update rating
    const ratingRes = await request(app.getHttpServer())
      .put(`/products/${createdId}/rating`)
      .send({ rating: 5 })
      .expect(200);

    expect(ratingRes.body.rating).toBe(5);

    // 4. Delete product
    await request(app.getHttpServer())
      .delete(`/products/${createdId}`)
      .expect(204);

    // 5. Verify 404
    await request(app.getHttpServer())
      .get(`/products/${createdId}`)
      .expect(404);
  });
});
