import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class TwoFactorConfigService {
  constructor(private configService: ConfigService) {}

  /**
   * 獲取 2FA 加密金鑰
   * 從環境變數或 secrets 檔案中獲取
   */
  getEncryptionKey(): string {
    // 優先從環境變數獲取
    let encryptionKey =
      process.env.TWO_FACTOR_ENCRYPTION_KEY ||
      this.configService.get<string>('TWO_FACTOR_ENCRYPTION_KEY');

    if (!encryptionKey) {
      // 如果環境變數沒有，嘗試從 secrets 檔案獲取
      try {
        const secretPath = path.join(
          process.cwd(),
          'secrets',
          '2fa_encryption_key.txt',
        );
        encryptionKey = fs.readFileSync(secretPath, 'utf8').trim();
      } catch {
        // 如果都獲取不到，使用預設值並發出警告
        console.warn(
          '⚠️  使用預設的 2FA 加密金鑰，生產環境請設定 TWO_FACTOR_ENCRYPTION_KEY 環境變數',
        );
        encryptionKey = 'default-2fa-encryption-key-32chars!';
      }
    }

    // 確保金鑰長度符合要求
    if (!encryptionKey || encryptionKey.length < 32) {
      throw new InternalServerErrorException(
        '2FA 加密金鑰長度必須至少 32 字元',
      );
    }

    return encryptionKey;
  }

  /**
   * 獲取應用程式名稱（用於 TOTP）
   */
  getAppName(): string {
    return this.configService.get<string>('APP_NAME', 'BlogApp');
  }

  /**
   * 獲取 2FA 相關配置
   */
  get2FAConfig() {
    return {
      encryptionKey: this.getEncryptionKey(),
      appName: this.getAppName(),
      tokenWindow: this.configService.get<number>('TWO_FACTOR_TOKEN_WINDOW', 1), // TOTP 時間窗口
      backupCodeLength: this.configService.get<number>(
        'TWO_FACTOR_BACKUP_CODE_LENGTH',
        8,
      ),
      backupCodeCount: this.configService.get<number>(
        'TWO_FACTOR_BACKUP_CODE_COUNT',
        10,
      ),
    };
  }
}
