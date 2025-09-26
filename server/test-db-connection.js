const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'node_vue_db3'
};

// 测试数据库连接
async function testConnection() {
  try {
    console.log('正在测试数据库连接...');
    const connection = await mysql.createConnection(dbConfig);
    console.log('数据库连接成功！');
    
    // 测试查询
    const [rows] = await connection.execute('SELECT DATABASE()');
    console.log('当前数据库:', rows[0]['DATABASE()']);
    
    // 查询users表数据
    const [users] = await connection.execute('SELECT * FROM users LIMIT 1');
    console.log('用户表数据示例:', users[0]);
    
    await connection.end();
    console.log('测试完成，连接已关闭。');
  } catch (error) {
    console.error('数据库连接测试失败:', error.message);
    process.exit(1);
  }
}

testConnection();