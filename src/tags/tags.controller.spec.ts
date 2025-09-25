import { Test, TestingModule } from '@nestjs/testing';
import { TagsController } from './tags.controller';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

describe('TagsController', () => {
  let controller: TagsController;
  let tagsService: TagsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TagsController],
      providers: [
        {
          provide: TagsService,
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

    controller = module.get<TagsController>(TagsController);
    tagsService = module.get<TagsService>(TagsService);
  });

  it('應該被正確建立', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('應該呼叫 tagsService.findAll 並回傳結果', async () => {
      const result = [
        { id: 1, name: 'NestJS', createdAt: new Date(), updatedAt: new Date() },
        { id: 2, name: 'React', createdAt: new Date(), updatedAt: new Date() },
      ];
      (tagsService.findAll as jest.Mock).mockResolvedValue(result);

      expect(await controller.findAll()).toEqual(result);
      expect(tagsService.findAll).toHaveBeenCalledWith();
    });
  });

  describe('create', () => {
    it('應該呼叫 tagsService.create', async () => {
      const data = { name: '新標籤' };
      (tagsService.create as jest.Mock).mockResolvedValue(undefined);

      await controller.create(data);
      expect(tagsService.create).toHaveBeenCalledWith(data);
    });
  });

  describe('update', () => {
    it('應該呼叫 tagsService.update', async () => {
      const id = 1;
      const data = { name: '更新標籤' };
      (tagsService.update as jest.Mock).mockResolvedValue(undefined);

      await controller.update(id, data);
      expect(tagsService.update).toHaveBeenCalledWith(1, data);
    });
  });

  describe('remove', () => {
    it('應該呼叫 tagsService.remove', async () => {
      const id = 1;
      (tagsService.remove as jest.Mock).mockResolvedValue(undefined);

      await controller.remove(id);
      expect(tagsService.remove).toHaveBeenCalledWith(1);
    });
  });
});
