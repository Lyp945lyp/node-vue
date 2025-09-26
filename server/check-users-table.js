const db = require('./config/db');

// 检查users表的结构和密码存储方式
async function checkUsersTable() {
  try {
    console.log('连接数据库...');
    
    // 查询管理员用户密码信息（只显示部分密码）
    const [admins] = await db.execute('SELECT id, username, LEFT(password, 10) as partial_password, LENGTH(password) as password_length FROM users WHERE role = ? LIMIT 1', ['admin']);
    
    console.log('\n管理员用户密码信息:');
    if (admins.length > 0) {
      const admin = admins[0];
      console.log(`ID: ${admin.id}`);
      console.log(`用户名: ${admin.username}`);
      console.log(`密码前10个字符: ${admin.partial_password}`);
      console.log(`密码长度: ${admin.password_length}`);
      // 检查是否是bcrypt加密的密码（通常以$2b$开头）
      const isBcrypt = admin.partial_password.startsWith('$2b$');
      console.log(`是否为bcrypt加密: ${isBcrypt}`);
    } else {
      console.log('未找到管理员用户');
    }
    
    // 创建一个测试用户（如果需要）
    console.log('\n是否需要创建一个测试管理员用户? (y/n)');
    
  } catch (error) {
    console.error('查询失败:', error.message);
  } finally {
    // 关闭数据库连接
    process.exit(0);
  }
}

// 运行查询
checkUsersTable();