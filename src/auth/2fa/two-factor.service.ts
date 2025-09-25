import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { authenticator } from 'otplib';

import * as CryptoJS from 'crypto-js';

/**
 * 2FA 相關服務
 * 提供雙因素認證相關功能，包括：
 * - 產生和驗證 TOTP 代碼
 * - 管理備份碼
 * - 加密敏感資料
 */
@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name);
  private readonly BACKUP_CODE_COUNT = 10;
  private readonly BACKUP_CODE_LENGTH = 12;

  /**
   * 加密秘密金鑰
   * @param secret - 要加密的秘密金鑰
   * @param encryptionKey - 加密金鑰（應從環境變數取得）
   * @returns 加密後的字串
   */
  private encryptSecret(secret: string, encryptionKey: string): string {
    if (!encryptionKey || encryptionKey.length < 32) {
      throw new BadRequestException('加密金鑰長度至少需要 32 個字元');
    }
    return CryptoJS.AES.encrypt(secret, encryptionKey).toString();
  }

  /**
   * 解密秘密金鑰
   * @param encryptedSecret - 加密後的秘密金鑰
   * @param encryptionKey - 加密金鑰（應從環境變數取得）
   * @returns 解密後的金鑰
   */
  private decryptSecret(
    encryptedSecret: string,
    encryptionKey: string,
  ): string {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedSecret, encryptionKey);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      this.logger.error('解密秘密金鑰失敗', error);
      throw new InternalServerErrorException(
        '解密失敗，請檢查加密金鑰是否正確',
      );
    }
  }

  /**
   * 產生並加密 TOTP secret
   * @param encryptionKey - 加密金鑰
   * @returns 包含加密後和原始 secret 的物件
   */
  generateAndEncryptSecret(encryptionKey: string): {
    encryptedSecret: string;
    rawSecret: string;
  } {
    const rawSecret = authenticator.generateSecret(32);
    const encryptedSecret = this.encryptSecret(rawSecret, encryptionKey);
    return { encryptedSecret, rawSecret };
  }

  /**
   * 產生 OTP Auth URL
   * @param email - 用戶電子郵件
   * @param secret - TOTP secret
   * @returns OTP Auth URL
   */
  generateOtpAuthUrl(
    email: string,
    secret: string,
    appName = 'BlogApp',
  ): string {
    return authenticator.keyuri(email, appName, secret);
  }

  /**
   * 產生一組備份碼
   * @returns 備份碼陣列
   */
  generateBackupCodes(): string[] {
    const codes: string[] = [];
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 移除容易混淆的字元

    for (let i = 0; i < this.BACKUP_CODE_COUNT; i++) {
      let code = '';
      for (let j = 0; j < this.BACKUP_CODE_LENGTH; j++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        code += characters[randomIndex];

        // 每 4 個字元加入連字號（最後一組不加）

        if ((j + 1) % 4 === 0 && j < this.BACKUP_CODE_LENGTH - 1) {
          code += '-';
        }
      }
      codes.push(code);
    }
    return codes;
  }

  /**
   * 驗證 TOTP code
   * @param token - 使用者輸入的驗證碼
   * @param encryptedSecret - 加密後的秘密金鑰
   * @param encryptionKey - 加密金鑰
   * @returns 驗證結果
   */
  verifyTOTP(
    token: string,
    encryptedSecret: string,
    encryptionKey: string,
  ): boolean {
    try {
      const secret = this.decryptSecret(encryptedSecret, encryptionKey);
      return authenticator.check(token, secret);
    } catch (error) {
      this.logger.error('驗證 TOTP 時發生錯誤', error);
      return false;
    }
  }

  /**
   * 驗證備份碼
   * @param code - 使用者輸入的備份碼
   * @param usedBackupCodes - 已使用過的備份碼陣列
   * @param validBackupCodes - 有效的備份碼陣列
   * @returns 驗證結果
   */
  verifyBackupCode(
    code: string,
    usedBackupCodes: string[],
    validBackupCodes: string[],
  ): { isValid: boolean; updatedUsedCodes: string[] } {
    // 移除所有連字號和空白，並轉大寫以進行比較
    const normalizedCode = code.replace(/[-\s]/g, '').toUpperCase();

    // 檢查是否為已使用過的備份碼
    if (usedBackupCodes.includes(normalizedCode)) {
      return { isValid: false, updatedUsedCodes: usedBackupCodes };
    }

    // 檢查是否為有效的備份碼
    const isValid = validBackupCodes.some(
      (validCode) =>
        validCode.replace(/[-\s]/g, '').toUpperCase() === normalizedCode,
    );

    // 如果驗證成功，將該備份碼標記為已使用
    const updatedUsedCodes = isValid
      ? [...usedBackupCodes, normalizedCode]
      : usedBackupCodes;

    return { isValid, updatedUsedCodes };
  }
}
