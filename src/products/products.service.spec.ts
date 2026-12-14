import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { getRepositoryToken } from '@mikro-orm/nestjs';
import { Product } from '../entity/product.entity';
import { EntityManager } from '@mikro-orm/core';
import { ImageService } from '../commons/image/image.service';

const fn = () => (typeof vi !== 'undefined' ? vi.fn() : jest.fn());

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepo: {
    find: ReturnType<typeof fn>;
    findAll: ReturnType<typeof fn>;
    findOne: ReturnType<typeof fn>;
  };

  beforeEach(async () => {
    productRepo = {
      find: fn(),
      findAll: fn(),
      findOne: fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: productRepo,
        },
        {
          provide: EntityManager,
          useValue: {
            persist: fn().mockReturnThis(),
            remove: fn().mockReturnThis(),
            flush: fn(),
          },
        },
        {
          provide: ImageService,
          useValue: {
            saveImage: fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all products when search is omitted or blank', async () => {
    const mockProducts = [{ id: 1, description: 'SSD 256GB' }] as Product[];
    productRepo.findAll.mockResolvedValue(mockProducts);

    await expect(service.getProducts()).resolves.toEqual(mockProducts);
    await expect(service.getProducts('   ')).resolves.toEqual(mockProducts);
    expect(productRepo.findAll).toHaveBeenCalledTimes(2);
    expect(productRepo.find).not.toHaveBeenCalled();
  });

  it('should filter products by description using $like when search is provided', async () => {
    const mockProducts = [{ id: 3, description: 'SSD 256GB' }] as Product[];
    productRepo.find.mockResolvedValue(mockProducts);

    await expect(service.getProducts('  ssd  ')).resolves.toEqual(mockProducts);
    expect(productRepo.find).toHaveBeenCalledWith({
      description: { $like: '%ssd%' },
    });
    expect(productRepo.findAll).not.toHaveBeenCalled();
  });
});
