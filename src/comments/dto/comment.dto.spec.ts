import { CommentDto } from './comment.dto';

describe('CommentDto', () => {
  describe('實例化', () => {
    it('應該成功建立 CommentDto 實例', () => {
      const dto = new CommentDto();
      expect(dto).toBeDefined();
      expect(dto).toBeInstanceOf(CommentDto);
    });
  });

  describe('類型檢查', () => {
    it('應該是一個可實例化的類別', () => {
      expect(typeof CommentDto).toBe('function');
      expect(() => new CommentDto()).not.toThrow();
    });

    it('實例應該具有正確的建構函數', () => {
      const dto = new CommentDto();
      expect(dto.constructor).toBe(CommentDto);
      expect(dto.constructor.name).toBe('CommentDto');
    });
  });

  describe('物件操作', () => {
    it('應該支援物件展開操作', () => {
      const dto = new CommentDto();
      const spread = { ...dto };
      expect(spread).toEqual(dto);
    });

    it('應該支援 JSON 序列化', () => {
      const dto = new CommentDto();
      expect(() => JSON.stringify(dto)).not.toThrow();

      const jsonString = JSON.stringify(dto);
      expect(typeof jsonString).toBe('string');
    });

    it('應該支援 Object.keys 操作', () => {
      const dto = new CommentDto();
      const keys = Object.keys(dto);
      expect(Array.isArray(keys)).toBe(true);
    });
  });

  describe('原型鏈', () => {
    it('應該正確繼承 Object 原型', () => {
      const dto = new CommentDto();
      expect(dto instanceof Object).toBe(true);
      expect(dto.hasOwnProperty).toBeDefined();
      expect(dto.toString).toBeDefined();
    });

    it('應該有正確的原型鏈', () => {
      const dto = new CommentDto();
      expect(Object.getPrototypeOf(dto)).toBe(CommentDto.prototype);
      expect(Object.getPrototypeOf(CommentDto.prototype)).toBe(
        Object.prototype,
      );
    });
  });

  describe('等值比較', () => {
    it('相同的實例應該相等', () => {
      const dto = new CommentDto();
      expect(dto).toBe(dto);
      expect(dto === dto).toBe(true);
    });

    it('不同的實例應該不相等', () => {
      const dto1 = new CommentDto();
      const dto2 = new CommentDto();
      expect(dto1 === dto2).toBe(false);
      expect(dto1 !== dto2).toBe(true);
    });

    it('應該支援深度比較', () => {
      const dto1 = new CommentDto();
      const dto2 = new CommentDto();
      expect(JSON.stringify(dto1)).toEqual(JSON.stringify(dto2));
    });
  });

  describe('記憶體和性能', () => {
    it('應該能夠建立多個實例而不出錯', () => {
      const dtos: CommentDto[] = [];
      for (let i = 0; i < 100; i++) {
        dtos.push(new CommentDto());
      }
      expect(dtos.length).toBe(100);
      expect(dtos.every((dto) => dto instanceof CommentDto)).toBe(true);
    });

    it('實例建立應該快速完成', () => {
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        new CommentDto();
      }
      const end = performance.now();
      expect(end - start).toBeLessThan(100); // 應該在 100ms 內完成
    });
  });
});
