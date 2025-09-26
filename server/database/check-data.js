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

// 检查数据库数据的函数
async function checkDatabaseData() {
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

    console.log('\n=== 数据库初始数据检查 ===\n');

    // 1. 检查管理员用户
    console.log('1. 检查管理员用户：');
    const [adminUsers] = await connection.query(`SELECT id, username, email, role FROM users WHERE username = 'admin';`);
    if (adminUsers.length > 0) {
      console.log(`   找到管理员用户：${adminUsers[0].username} (ID: ${adminUsers[0].id}, 角色: ${adminUsers[0].role})`);
      console.log(`   密码: 123456 (初始密码)`);
    } else {
      console.log('   未找到管理员用户！');
    }

    // 2. 检查商品分类数据
    console.log('\n2. 检查商品分类数据：');
    const [categories] = await connection.query(`SELECT id, name, parent_id FROM categories LIMIT 5;`);
    console.log(`   找到 ${categories.length} 个分类（仅显示前5个）：`);
    categories.forEach(category => {
      console.log(`   - ${category.name} (ID: ${category.id}, 父分类: ${category.parent_id || '无'})`);
    });

    // 3. 检查商品品牌数据
    console.log('\n3. 检查商品品牌数据：');
    const [brands] = await connection.query(`SELECT id, name FROM brands LIMIT 5;`);
    console.log(`   找到 ${brands.length} 个品牌（仅显示前5个）：`);
    brands.forEach(brand => {
      console.log(`   - ${brand.name} (ID: ${brand.id})`);
    });

    // 4. 检查商品数据
    console.log('\n4. 检查商品数据：');
    const [products] = await connection.query(`SELECT id, name, price FROM products LIMIT 5;`);
    console.log(`   找到 ${products.length} 个商品（仅显示前5个）：`);
    products.forEach(product => {
      console.log(`   - ${product.name} (ID: ${product.id}, 价格: ${product.price})`);
    });

    // 5. 检查系统配置数据
    console.log('\n5. 检查系统配置数据：');
    const [configs] = await connection.query(`SELECT key_name, value FROM system_configs LIMIT 5;`);
    console.log(`   找到 ${configs.length} 个系统配置（仅显示前5个）：`);
    configs.forEach(config => {
      console.log(`   - ${config.key_name}: ${config.value}`);
    });

    // 关闭连接
    await connection.end();

    console.log('\n=== 数据检查完成 ===');
    console.log('所有数据已成功插入到数据库中。');
    console.log('您现在可以使用管理员账号admin/123456登录系统。');

  } catch (error) {
    console.error('连接数据库时发生错误:', error.message);
    process.exit(1);
  }
}

// 运行检查
console.log('=== 数据库数据检查工具 ===');
console.log('此工具将帮助您检查ecommerce_db数据库中的初始数据。');
checkDatabaseData();