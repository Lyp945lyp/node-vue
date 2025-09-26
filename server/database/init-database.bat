@echo off
REM 用于在Windows命令提示符中初始化数据库的批处理脚本

SET MYSQL_USER=root
@REM 切换数据库脚本执行
SET MYSQL_DB_SCRIPT=ecommerce_init.sql

REM 检查MySQL命令是否可用
mysql --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
  ECHO 错误：未找到MySQL命令。请确保MySQL已安装并添加到系统环境变量。
  PAUSE
  EXIT /B 1
)

REM 提示用户输入MySQL密码
SET "MYSQL_PASS="
SET /P MYSQL_PASS=请输入MySQL root用户密码（默认密码：123456，直接按Enter使用默认密码）： 
IF "%MYSQL_PASS%"=="" SET MYSQL_PASS=123456

REM 执行SQL脚本
mysql -u %MYSQL_USER% -p%MYSQL_PASS% < %MYSQL_DB_SCRIPT%

REM 检查命令是否成功执行
IF %ERRORLEVEL% EQU 0 (
  ECHO 数据库初始化成功！
) ELSE (
  ECHO 数据库初始化失败，请检查以下事项：
  ECHO 1. MySQL服务是否已启动
  ECHO 2. 输入的密码是否正确
  ECHO 3. 当前目录下是否存在init.sql文件
)

PAUSE