import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let categoriesService: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: {
            findAll: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<CategoriesController>(CategoriesController);
    categoriesService = module.get<CategoriesService>(CategoriesService);
  });

  it('應該被正確建立', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('應該呼叫 categoriesService.findAll 並回傳結果', async () => {
      const result = [
        { id: 1, name: '技術', createdAt: new Date(), updatedAt: new Date() },
        { id: 2, name: '生活', createdAt: new Date(), updatedAt: new Date() },
      ];
      (categoriesService.findAll as jest.Mock).mockResolvedValue(result);

      expect(await controller.findAll()).toEqual(result);
      expect(categoriesService.findAll).toHaveBeenCalledWith();
    });
  });

  describe('create', () => {
    it('應該呼叫 categoriesService.create', async () => {
      const data = { name: '新分類' };
      (categoriesService.create as jest.Mock).mockResolvedValue(undefined);

      await controller.create(data);
      expect(categoriesService.create).toHaveBeenCalledWith(data);
    });
  });

  describe('update', () => {
    it('應該呼叫 categoriesService.update', async () => {
      const id = '1';
      const data = { name: '更新分類' };
      (categoriesService.update as jest.Mock).mockResolvedValue(undefined);

      await controller.update(id, data);
      expect(categoriesService.update).toHaveBeenCalledWith(1, data);
    });
  });

  describe('remove', () => {
    it('應該呼叫 categoriesService.remove', async () => {
      const id = '1';
      (categoriesService.remove as jest.Mock).mockResolvedValue(undefined);

      await controller.remove(id);
      expect(categoriesService.remove).toHaveBeenCalledWith(1);
    });
  });
});
