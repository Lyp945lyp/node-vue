// 用于执行ecommerce_init.sql文件的Node.js脚本
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const readline = require('readline').createInterface({
  input: process.stdin,
  output: process.stdout
});

// MySQL连接配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '', // 将在后面设置
  multipleStatements: true // 允许执行多条SQL语句
};

// 执行SQL脚本的函数
async function executeSqlScript() {
  try {
    // 读取SQL文件内容
    const sqlFilePath = path.join(__dirname, 'ecommerce_init.sql');
    
    // 检查文件是否存在
    if (!fs.existsSync(sqlFilePath)) {
      console.error(`错误：未找到 ${sqlFilePath} 文件！`);
      process.exit(1);
    }
    
    // 读取SQL文件内容
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // 请求用户输入MySQL密码
    const password = await new Promise((resolve) => {
      readline.question('请输入MySQL root用户密码（默认密码：123456，直接按Enter使用默认密码）： ', (input) => {
        resolve(input || '123456');
        readline.close();
      });
    });
    
    // 更新密码配置
    dbConfig.password = password;
    
    console.log('正在连接MySQL服务器...');
    const connection = await mysql.createConnection(dbConfig);
    console.log('MySQL服务器连接成功！');
    
    console.log('正在执行ecommerce_init.sql文件...');
    console.log('这可能需要一些时间，请耐心等待...');
    
    // 先删除现有的ecommerce_db数据库（如果存在）
    try {
      await connection.query('DROP DATABASE IF EXISTS ecommerce_db;');
      console.log('已删除现有的ecommerce_db数据库');
    } catch (dropError) {
      console.log('删除现有数据库时发生错误（可能数据库不存在）:', dropError.message);
    }
    
    // 执行SQL脚本
    await connection.query(sqlContent);
    
    // 关闭连接
    await connection.end();
    
    console.log('\n数据库初始化成功！');
    console.log('ecommerce_db数据库已创建完成，包含以下内容：');
    console.log('- 15个表结构（用户表、商品表、订单表等）');
    console.log('- 初始管理员用户：admin/123456');
    console.log('- 示例分类、品牌、商品数据');
    console.log('- 促销活动和优惠券数据');
    console.log('- 系统配置数据');
    console.log('您现在可以使用此数据库进行开发和测试。');
    
  } catch (error) {
    console.error('\n数据库初始化失败:', error.message);
    console.error('请检查以下事项：');
    console.error('1. MySQL服务是否已启动');
    console.error('2. 输入的密码是否正确');
    console.error('3. 当前目录下是否存在ecommerce_init.sql文件');
    console.error('4. 您可能需要先安装依赖：npm install mysql2');
    process.exit(1);
  }
}

// 运行脚本
console.log('=== ecommerce_init.sql 执行工具 ===');
console.log('此工具将帮助您执行ecommerce_init.sql文件，初始化电商系统所需的数据库。');
executeSqlScript();