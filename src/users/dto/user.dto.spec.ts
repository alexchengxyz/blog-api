import { UserDto } from './user.dto';

describe('UserDto', () => {
  let userDto: UserDto;

  beforeEach(() => {
    userDto = new UserDto();
  });

  describe('類別實例化', () => {
    it('應該成功建立 UserDto 實例', () => {
      expect(userDto).toBeDefined();
      expect(userDto).toBeInstanceOf(UserDto);
    });

    it('應該包含所有必要的屬性', () => {
      expect(userDto).toHaveProperty('id');
      expect(userDto).toHaveProperty('email');
      expect(userDto).toHaveProperty('name');
      expect(userDto).toHaveProperty('role');
      expect(userDto).toHaveProperty('createdAt');
      expect(userDto).toHaveProperty('updatedAt');
    });
  });

  describe('屬性賦值', () => {
    it('應該正確設定 id 屬性', () => {
      const testId = 123;
      userDto.id = testId;
      expect(userDto.id).toBe(testId);
      expect(typeof userDto.id).toBe('number');
    });

    it('應該正確設定 email 屬性', () => {
      const testEmail = 'test@example.com';
      userDto.email = testEmail;
      expect(userDto.email).toBe(testEmail);
      expect(typeof userDto.email).toBe('string');
    });

    it('應該正確設定 name 屬性', () => {
      const testName = '測試用戶';
      userDto.name = testName;
      expect(userDto.name).toBe(testName);
      expect(typeof userDto.name).toBe('string');
    });

    it('應該正確設定 role 屬性', () => {
      const testRole = 'ADMIN';
      userDto.role = testRole;
      expect(userDto.role).toBe(testRole);
      expect(typeof userDto.role).toBe('string');
    });

    it('應該正確設定 createdAt 屬性', () => {
      const testDate = new Date('2024-01-01');
      userDto.createdAt = testDate;
      expect(userDto.createdAt).toBe(testDate);
      expect(userDto.createdAt).toBeInstanceOf(Date);
    });

    it('應該正確設定 updatedAt 屬性', () => {
      const testDate = new Date('2024-01-02');
      userDto.updatedAt = testDate;
      expect(userDto.updatedAt).toBe(testDate);
      expect(userDto.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('完整用戶資料模擬', () => {
    it('應該正確保存完整的用戶資料', () => {
      const mockUserData = {
        id: 1,
        email: 'admin@example.com',
        name: '管理員',
        role: 'ADMIN',
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-01T12:00:00Z'),
      };

      userDto.id = mockUserData.id;
      userDto.email = mockUserData.email;
      userDto.name = mockUserData.name;
      userDto.role = mockUserData.role;
      userDto.createdAt = mockUserData.createdAt;
      userDto.updatedAt = mockUserData.updatedAt;

      expect(userDto.id).toBe(mockUserData.id);
      expect(userDto.email).toBe(mockUserData.email);
      expect(userDto.name).toBe(mockUserData.name);
      expect(userDto.role).toBe(mockUserData.role);
      expect(userDto.createdAt).toBe(mockUserData.createdAt);
      expect(userDto.updatedAt).toBe(mockUserData.updatedAt);
    });

    it('應該支援不同角色的用戶', () => {
      const roles = ['USER', 'ADMIN', 'MODERATOR'];

      roles.forEach((role) => {
        userDto.role = role;
        expect(userDto.role).toBe(role);
      });
    });

    it('應該處理中文名稱', () => {
      const chineseNames = ['王小明', '李小華', '張三'];

      chineseNames.forEach((name) => {
        userDto.name = name;
        expect(userDto.name).toBe(name);
      });
    });

    it('應該處理各種 email 格式', () => {
      const emails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'admin+test@company.org',
        'numbers123@test.info',
      ];

      emails.forEach((email) => {
        userDto.email = email;
        expect(userDto.email).toBe(email);
      });
    });
  });
});
