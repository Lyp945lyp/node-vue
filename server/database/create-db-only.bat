@echo off
REM 简单的数据库创建批处理文件

mysql -u root -p123456 -e "CREATE DATABASE IF NOT EXISTS node_vue_db2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

IF %ERRORLEVEL% EQU 0 (
  ECHO 数据库创建成功！
) ELSE (
  ECHO 数据库创建失败，请检查MySQL服务是否启动以及密码是否正确。
)

PAUSE