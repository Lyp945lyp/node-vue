REM 专门用于执行ecommerce_init.sql文件的批处理脚本

@ECHO OFF
SETLOCAL

REM 配置MySQL连接参数
SET MYSQL_USER=root
SET MYSQL_DB_SCRIPT=ecommerce_init.sql

REM 检查当前目录是否存在ecommerce_init.sql文件
IF NOT EXIST %MYSQL_DB_SCRIPT% (
  ECHO 错误：当前目录下不存在 %MYSQL_DB_SCRIPT% 文件！
  ECHO 请确保在包含ecommerce_init.sql文件的目录下运行此脚本
  PAUSE
  EXIT /B 1
)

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
ECHO 正在执行 %MYSQL_DB_SCRIPT% 文件...
echo USE mysql; > temp.sql
echo SET PASSWORD FOR '%MYSQL_USER%'@'localhost' = PASSWORD('%MYSQL_PASS%'); >> temp.sql
ECHO 正在创建和初始化ecommerce_db数据库...
mysql -u %MYSQL_USER% -p%MYSQL_PASS% < %MYSQL_DB_SCRIPT%

REM 检查命令是否成功执行
IF %ERRORLEVEL% EQU 0 (
  ECHO 数据库初始化成功！
  ECHO ecommerce_db数据库已创建完成，包含以下内容：
  ECHO - 15个表结构（用户表、商品表、订单表等）
  ECHO - 初始管理员用户：admin/123456
  ECHO - 示例分类、品牌、商品数据
  ECHO - 促销活动和优惠券数据
  ECHO - 系统配置数据
  ECHO 您现在可以使用此数据库进行开发和测试。
) ELSE (
  ECHO 数据库初始化失败，请检查以下事项：
  ECHO 1. MySQL服务是否已启动
  ECHO 2. 输入的密码是否正确
  ECHO 3. 当前目录下是否存在 %MYSQL_DB_SCRIPT% 文件
  ECHO 4. 错误详情可能显示在上方输出中
)

REM 清理临时文件
IF EXIST temp.sql DEL temp.sql

PAUSE
ENDLOCAL