const Router = require('koa-router');
const db = require('../config/db');

const router = new Router();

// 获取所有用户
router.get('/users', async (ctx) => {
  try {
    const [users] = await db.query('SELECT id, username, email, created_at FROM users');
    ctx.status = 200;
    ctx.body = {
      success: true,
      data: users
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '获取用户列表失败',
      error: error.message
    };
  }
});

// 获取单个用户
router.get('/users/:id', async (ctx) => {
  try {
    const { id } = ctx.params;
    const [users] = await db.query('SELECT id, username, email, created_at FROM users WHERE id = ?', [id]);
    
    if (users.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '用户不存在'
      };
      return;
    }
    
    ctx.status = 200;
    ctx.body = {
      success: true,
      data: users[0]
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '获取用户信息失败',
      error: error.message
    };
  }
});

// 创建新用户
router.post('/users', async (ctx) => {
  try {
    const { username, email, password } = ctx.request.body;
    
    // 简单验证
    if (!username || !email || !password) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: '请填写所有必填字段'
      };
      return;
    }
    
    // 插入用户数据
    const [result] = await db.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, password]
    );
    
    ctx.status = 201;
    ctx.body = {
      success: true,
      message: '用户创建成功',
      data: {
        id: result.insertId,
        username,
        email
      }
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '创建用户失败',
      error: error.message
    };
  }
});

// 更新用户
router.put('/users/:id', async (ctx) => {
  try {
    const { id } = ctx.params;
    const { username, email } = ctx.request.body;
    
    // 检查用户是否存在
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '用户不存在'
      };
      return;
    }
    
    // 更新用户信息
    await db.query(
      'UPDATE users SET username = ?, email = ? WHERE id = ?',
      [username, email, id]
    );
    
    ctx.status = 200;
    ctx.body = {
      success: true,
      message: '用户信息更新成功'
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '更新用户信息失败',
      error: error.message
    };
  }
});

// 删除用户
router.delete('/users/:id', async (ctx) => {
  try {
    const { id } = ctx.params;
    
    // 检查用户是否存在
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '用户不存在'
      };
      return;
    }
    
    // 删除用户
    await db.query('DELETE FROM users WHERE id = ?', [id]);
    
    ctx.status = 200;
    ctx.body = {
      success: true,
      message: '用户删除成功'
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '删除用户失败',
      error: error.message
    };
  }
});

module.exports = router;