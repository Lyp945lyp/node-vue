const mysql = require('mysql2');

// 创建数据库连接池
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root', // 默认用户名，实际使用时请修改
  password: '123456', // 默认密码为空，实际使用时请修改
  database: 'node_vue_db3', // 数据库名称，需要先创建
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 获取连接池的Promise版本
const promisePool = pool.promise();

module.exports = promisePool;