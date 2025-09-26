// 导入mysql2模块
const mysql = require('mysql2/promise');

// 数据库配置，从db.js中获取
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// 创建数据库和表的函数
async function createDatabase() {
  try {
    // 先不指定数据库连接
    const connection = await mysql.createConnection(dbConfig);
    
    // 创建数据库
    console.log('正在创建数据库 node_vue_db3...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS node_vue_db3 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('数据库创建成功！');
    
    // 关闭连接
    await connection.end();
    
    // 连接到新创建的数据库
    const dbConnection = await mysql.createConnection({
      ...dbConfig,
      database: 'node_vue_db3'
    });
    
    // 创建users表
    console.log('正在创建users表...');
    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // 插入示例用户数据（使用INSERT IGNORE避免重复键错误）
    await dbConnection.execute(
      'INSERT IGNORE INTO users (username, email, password) VALUES (?, ?, ?), (?, ?, ?)',
      ['user1', 'user1@example.com', 'password1', 'user2', 'user2@example.com', 'password2']
    );
    console.log('users表创建并插入数据成功！（已存在的数据将被忽略）');
    
    // 创建products表
    console.log('正在创建products表...');
    await dbConnection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // 插入示例产品数据（使用INSERT IGNORE避免重复键错误）
    await dbConnection.execute(
      'INSERT IGNORE INTO products (name, description, price, stock) VALUES (?, ?, ?, ?), (?, ?, ?, ?)',
      ['产品1', '产品1', 19.99, 100, '产品2', '产品2', 29.99, 50]
    );
    console.log('products表创建并插入数据成功！（已存在的数据将被忽略）');
    
    // 关闭数据库连接
    await dbConnection.end();
    
    console.log('所有数据库初始化操作完成！');
    
  } catch (error) {
    console.error('数据库初始化失败:', error.message);
    process.exit(1);
  }
}

// 运行函数
createDatabase();