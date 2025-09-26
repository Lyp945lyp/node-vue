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
  database: 'ecommerce_db'
};

// 检查数据库表的函数
async function checkDatabaseTables() {
  try {
    // 请求用户输入MySQL密码
    const password = await new Promise((resolve) => {
      readline.question('请输入MySQL root用户密码（默认密码：123456，直接按Enter使用默认密码）： ', (input) => {
        resolve(input || '123456');
        readline.close();
      });
    });

    // 更新密码配置
    dbConfig.password = password;

    console.log('正在连接到ecommerce_db数据库...');
    const connection = await mysql.createConnection(dbConfig);
    console.log('MySQL服务器连接成功！');

    // 查询数据库中的所有表
    const [tables] = await connection.query(
      `SHOW TABLES;`
    );

    console.log(`\necommerce_db数据库中的表列表（共${tables.length}个表）：`);
    
    // 使用SHOW TABLES查询时，列名会根据MySQL版本有所不同，通常是Tables_in_ecommerce_db
    const tableColumnName = Object.keys(tables[0])[0];
    
    tables.forEach((table, index) => {
      console.log(`${index + 1}. ${table[tableColumnName]}`);
    });
    
    // 显示表的结构信息（可选）
    console.log('\n表的结构信息将帮助您确认表是否正确创建：');
    for (const table of tables) {
      const tableName = table[tableColumnName];
      console.log(`\n表名: ${tableName}`);
      try {
        const [columns] = await connection.query(`SHOW COLUMNS FROM ${tableName};`);
        console.log(`  列数: ${columns.length}`);
      } catch (e) {
        console.log(`  获取列信息失败: ${e.message}`);
      }
    }

    // 关闭连接
    await connection.end();

  } catch (error) {
    console.error('连接数据库时发生错误:', error.message);
    process.exit(1);
  }
}

// 运行检查
console.log('=== 数据库表检查工具 ===');
console.log('此工具将帮助您检查ecommerce_db数据库中的表数量和列表。');
checkDatabaseTables();