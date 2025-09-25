import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { TwoFactorService } from './two-factor.service';

// Mock otplib
jest.mock('otplib', () => ({
  authenticator: {
    generateSecret: jest.fn(),
    keyuri: jest.fn(),
    check: jest.fn(),
  },
}));

// Mock crypto-js
jest.mock('crypto-js', () => ({
  AES: {
    encrypt: jest.fn(),
    decrypt: jest.fn(),
  },
  enc: {
    Utf8: 'UTF8',
  },
}));

describe('TwoFactorService', () => {
  let service: TwoFactorService;

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        const config: Record<string, string> = {
          JWT_SECRET: 'test-jwt-secret-32-characters-long',
          APP_NAME: 'Test Blog App',
        };
        return config[key] || '';
      }),
    };

    const mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TwoFactorService,
        { provide: ConfigService, useValue: mockConfigService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<TwoFactorService>(TwoFactorService);
    jest.clearAllMocks();
  });

  describe('generateBackupCodes', () => {
    it('應該生成10個備份碼', () => {
      const codes = service.generateBackupCodes();

      expect(codes).toHaveLength(10);
      codes.forEach((code) => {
        expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
        expect(code.length).toBe(14);
      });
    });

    it('應該生成唯一的備份碼', () => {
      const codes = service.generateBackupCodes();
      const uniqueCodes = new Set(codes);
      expect(uniqueCodes.size).toBe(codes.length);
    });

    it('多次執行應該產生不同的備份碼集合', () => {
      const codes1 = service.generateBackupCodes();
      const codes2 = service.generateBackupCodes();
      expect(codes1).not.toEqual(codes2);
    });
  });

  describe('verifyBackupCode', () => {
    const validCodes = ['ABCD-EFGH-IJKL', 'MNOP-QRST-UVWX'];
    const usedCodes = ['USED-CODE-TEST'];

    it('應該驗證有效的備份碼', () => {
      const result = service.verifyBackupCode(
        'ABCD-EFGH-IJKL',
        usedCodes,
        validCodes,
      );

      expect(result.isValid).toBe(true);
      expect(result.updatedUsedCodes).toContain('ABCDEFGHIJKL');
    });

    it('應該拒絕已使用的備份碼', () => {
      const result = service.verifyBackupCode(
        'USED-CODE-TEST',
        usedCodes,
        validCodes,
      );

      expect(result.isValid).toBe(false);
    });

    it('應該拒絕無效的備份碼', () => {
      const result = service.verifyBackupCode(
        'INVALID-CODE',
        usedCodes,
        validCodes,
      );

      expect(result.isValid).toBe(false);
    });

    it('應該處理不同格式的備份碼', () => {
      const result = service.verifyBackupCode(
        'ABCDEFGHIJKL',
        usedCodes,
        validCodes,
      );

      expect(result.isValid).toBe(true);
    });

    it('應該處理小寫備份碼', () => {
      const result = service.verifyBackupCode(
        'abcd-efgh-ijkl',
        usedCodes,
        validCodes,
      );

      expect(result.isValid).toBe(true);
    });
  });

  describe('verifyTOTP', () => {
    it('應該成功驗證 TOTP', () => {
      const mockOtplib = require('otplib');
      const mockCrypto = require('crypto-js');

      mockCrypto.AES.decrypt.mockReturnValue({
        toString: jest.fn().mockReturnValue('decrypted-secret'),
      });
      mockOtplib.authenticator.check.mockReturnValue(true);

      const result = service.verifyTOTP(
        '123456',
        'encrypted-secret',
        'encryption-key',
      );

      expect(result).toBe(true);
    });

    it('當解密失敗時應該回傳 false', () => {
      const mockCrypto = require('crypto-js');
      mockCrypto.AES.decrypt.mockImplementation(() => {
        throw new Error('Decryption failed');
      });

      const result = service.verifyTOTP(
        '123456',
        'invalid-encrypted-secret',
        'encryption-key',
      );

      expect(result).toBe(false);
    });

    it('當 TOTP 驗證失敗時應該回傳 false', () => {
      const mockOtplib = require('otplib');
      const mockCrypto = require('crypto-js');

      mockCrypto.AES.decrypt.mockReturnValue({
        toString: jest.fn().mockReturnValue('decrypted-secret'),
      });
      mockOtplib.authenticator.check.mockReturnValue(false);

      const result = service.verifyTOTP(
        'invalid-code',
        'encrypted-secret',
        'encryption-key',
      );

      expect(result).toBe(false);
    });
  });
});
