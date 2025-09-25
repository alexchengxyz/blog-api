-- 授權使用者創建資料庫的權限（支援 Prisma Shadow Database）
-- 注意：MySQL 容器會自動創建 MYSQL_USER 指定的用戶
-- 這裡我們需要給該用戶額外的權限來創建 shadow database

-- 等待用戶創建完成
SELECT SLEEP(2);

-- 授權給 bloguser（從 .env 中的 DB_USER）
GRANT ALL PRIVILEGES ON *.* TO 'bloguser'@'%' WITH GRANT OPTION;
GRANT CREATE ON *.* TO 'bloguser'@'%';
FLUSH PRIVILEGES;

-- 顯示用戶權限以便調試
SHOW GRANTS FOR 'bloguser'@'%';
