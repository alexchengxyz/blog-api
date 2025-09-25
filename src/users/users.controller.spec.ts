import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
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

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
  });

  it('應該被正確建立', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('應該呼叫 usersService.findAll 並回傳結果', async () => {
      const query = { page: 1, limit: 10, search: 'test' };
      const result = { data: [], total: 0, page: 1, limit: 10 };
      (usersService.findAll as jest.Mock).mockResolvedValue(result);

      expect(await controller.findAll(query)).toEqual(result);
      expect(usersService.findAll).toHaveBeenCalledWith(query);
    });
  });

  describe('findOne', () => {
    it('應該呼叫 usersService.findOne 並回傳結果', async () => {
      const id = '1';
      const result = { id: 1, name: 'Test User', email: 'test@example.com' };
      (usersService.findOne as jest.Mock).mockResolvedValue(result);

      expect(await controller.findOne(id)).toEqual(result);
      expect(usersService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('update', () => {
    it('應該呼叫 usersService.update', async () => {
      const id = '1';
      const data = { name: '新名字', role: 'USER' as const };
      (usersService.update as jest.Mock).mockResolvedValue(undefined);

      await controller.update(id, data);
      expect(usersService.update).toHaveBeenCalledWith(1, data);
    });
  });

  describe('remove', () => {
    it('應該呼叫 usersService.remove', async () => {
      const id = '1';
      (usersService.remove as jest.Mock).mockResolvedValue(undefined);

      await controller.remove(id);
      expect(usersService.remove).toHaveBeenCalledWith(1);
    });
  });
});
