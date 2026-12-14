import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

const fn = () => (typeof vi !== 'undefined' ? vi.fn() : jest.fn());

describe('ProductsController', () => {
  let controller: ProductsController;
  let productsService: {
    getProducts: ReturnType<typeof fn>;
  };

  beforeEach(async () => {
    productsService = {
      getProducts: fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: {
            ...productsService,
            getProduct: fn(),
            insertProduct: fn(),
            updateProduct: fn(),
            deleteProduct: fn(),
            updateRating: fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: fn().mockReturnValue(''),
          },
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should pass search parameter to getProducts and format imageUrl', async () => {
    productsService.getProducts.mockResolvedValue([
      {
        id: 2,
        description: 'DDR4 RAM 32GB',
        imageUrl: 'img/ram.jpg',
        price: 120,
      },
    ]);
    const req = {
      protocol: 'http',
      headers: { host: 'localhost:3000' },
    } as unknown as Request;

    const result = await controller.getProducts(req, 'ram');

    expect(productsService.getProducts).toHaveBeenCalledWith('ram');
    expect(result).toEqual({
      products: [
        {
          id: 2,
          description: 'DDR4 RAM 32GB',
          imageUrl: 'http://localhost:3000/img/ram.jpg',
          price: 120,
        },
      ],
    });
  });

  it('should call getProducts with undefined when search is omitted', async () => {
    productsService.getProducts.mockResolvedValue([]);
    const req = {
      protocol: 'http',
      headers: { host: 'localhost:3000' },
    } as unknown as Request;

    const result = await controller.getProducts(req);

    expect(productsService.getProducts).toHaveBeenCalledWith(undefined);
    expect(result).toEqual({ products: [] });
  });
});
