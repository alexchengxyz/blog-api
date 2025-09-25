import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { InternalServerErrorFilter } from './internal-server-error.filter';

describe('InternalServerErrorFilter', () => {
  let filter: InternalServerErrorFilter;
  let mockResponse: any;
  let mockRequest: any;
  let mockHost: ArgumentsHost;
  let originalNodeEnv: string | undefined;

  beforeEach(() => {
    // 保存原始環境變數
    originalNodeEnv = process.env.NODE_ENV;
    // 設定為開發環境以啟用日誌
    process.env.NODE_ENV = 'development';

    filter = new InternalServerErrorFilter();

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockRequest = {
      url: '/test',
      method: 'GET',
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue(mockResponse),
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as any;
  });

  it('should handle HttpException correctly', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      messages: ['請求格式錯誤', 'Test error'],
    });
  });

  it('should handle 500 errors with unified message', () => {
    const exception = new HttpException(
      'Database error',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );

    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      messages: ['伺服器內部錯誤', 'Database error'],
    });
  });

  it('should handle non-HttpException with 500 status', () => {
    const exception = new Error('Database connection failed');

    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      messages: ['伺服器內部錯誤', 'Database connection failed'],
    });
  });

  it('should handle unknown exceptions with 500 status', () => {
    const exception = 'String error';

    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      messages: ['伺服器內部錯誤', 'String error'],
    });
  });

  afterEach(() => {
    // 恢復原始環境變數
    if (originalNodeEnv !== undefined) {
      process.env.NODE_ENV = originalNodeEnv;
    } else {
      delete process.env.NODE_ENV;
    }
  });

  it('should not log in production environment', () => {
    // 設定為生產環境
    process.env.NODE_ENV = 'production';

    // 創建新的 filter 實例以反映環境變更
    const prodFilter = new InternalServerErrorFilter();
    const exception = new Error('Database connection failed');

    // 監聽 logger.error 是否被調用
    const loggerSpy = jest.spyOn(prodFilter['logger'], 'error');

    prodFilter.catch(exception, mockHost);

    // 在生產環境下，日誌不應該被記錄
    expect(loggerSpy).not.toHaveBeenCalled();

    // 但 response 仍應正常回傳
    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      messages: ['伺服器內部錯誤', 'Database connection failed'],
    });

    loggerSpy.mockRestore();
  });
});
