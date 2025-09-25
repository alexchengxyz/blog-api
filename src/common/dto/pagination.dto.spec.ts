import { PaginationDto } from './pagination.dto';

describe('PaginationDto', () => {
  describe('實例化', () => {
    it('應該成功建立 PaginationDto 實例', () => {
      const dto = new PaginationDto();
      expect(dto).toBeDefined();
      expect(dto).toBeInstanceOf(PaginationDto);
    });

    it('應該有預設的屬性定義', () => {
      const dto = new PaginationDto();

      // 檢查屬性是否存在
      expect('page' in dto).toBe(true);
      expect('limit' in dto).toBe(true);
    });

    it('應該有預設值', () => {
      const dto = new PaginationDto();
      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(10);
    });
  });

  describe('屬性設定', () => {
    it('應該允許設定 page 屬性', () => {
      const dto = new PaginationDto();
      dto.page = 2;
      expect(dto.page).toBe(2);
    });

    it('應該允許設定 limit 屬性', () => {
      const dto = new PaginationDto();
      dto.limit = 20;
      expect(dto.limit).toBe(20);
    });

    it('page 應該接受正整數', () => {
      const dto = new PaginationDto();
      dto.page = 5;
      expect(dto.page).toBe(5);
      expect(typeof dto.page).toBe('number');
    });

    it('limit 應該接受正整數', () => {
      const dto = new PaginationDto();
      dto.limit = 50;
      expect(dto.limit).toBe(50);
      expect(typeof dto.limit).toBe('number');
    });
  });

  describe('預設值行為', () => {
    it('新建的 DTO 應該有預設的分頁值', () => {
      const dto = new PaginationDto();
      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(10);
    });

    it('應該支援覆寫預設值', () => {
      const dto = new PaginationDto();
      dto.page = 3;
      dto.limit = 25;
      expect(dto.page).toBe(3);
      expect(dto.limit).toBe(25);
    });
  });

  describe('完整資料設定', () => {
    it('應該允許設定完整的分頁資料', () => {
      const dto = new PaginationDto();
      dto.page = 2;
      dto.limit = 20;

      expect(dto.page).toBe(2);
      expect(dto.limit).toBe(20);
    });

    it('應該支援物件展開操作', () => {
      const dto = new PaginationDto();
      dto.page = 3;
      dto.limit = 15;

      const spread = { ...dto };

      expect(spread.page).toBe(3);
      expect(spread.limit).toBe(15);
    });
  });

  describe('驗證邏輯', () => {
    it('應該支援最小頁數為 1', () => {
      const dto = new PaginationDto();
      dto.page = 1;
      expect(dto.page).toBe(1);
    });

    it('應該支援最小每頁數量為 1', () => {
      const dto = new PaginationDto();
      dto.limit = 1;
      expect(dto.limit).toBe(1);
    });

    it('應該支援較大的分頁值', () => {
      const dto = new PaginationDto();
      dto.page = 100;
      dto.limit = 100;
      expect(dto.page).toBe(100);
      expect(dto.limit).toBe(100);
    });
  });

  describe('類型安全性', () => {
    it('page 屬性應該是數字類型', () => {
      const dto = new PaginationDto();
      expect(typeof dto.page).toBe('number');
    });

    it('limit 屬性應該是數字類型', () => {
      const dto = new PaginationDto();
      expect(typeof dto.limit).toBe('number');
    });

    it('應該保持屬性類型一致性', () => {
      const dto = new PaginationDto();
      dto.page = 42;
      dto.limit = 75;

      expect(Number.isInteger(dto.page)).toBe(true);
      expect(Number.isInteger(dto.limit)).toBe(true);
    });
  });
});
