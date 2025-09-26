const Router = require('koa-router');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = new Router({ prefix: '/api/admin' });

// JWT密钥（实际项目中应使用环境变量）
const JWT_SECRET = 'your_jwt_secret_key'; // 建议在生产环境中使用环境变量

// 管理员登录
router.post('/auth/login', async (ctx) => {
  try {
    const { username, password } = ctx.request.body;

    // 验证输入
    if (!username || !password) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: '请输入用户名和密码'
      };
      return;
    }

    // 查询管理员用户
    const [users] = await db.execute(
      'SELECT id, username, password, email, role FROM users WHERE username = ? AND role = ?',
      [username, 'admin']
    );

    if (users.length === 0) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '管理员账号不存在'
      };
      return;
    }

    const user = users[0];

    // 验证密码
    // 支持bcrypt加密的密码格式（$2a$、$2b$或$2y$开头）
    let passwordMatch = false;
    if (user.password.startsWith('$2')) {
      // 如果是bcrypt加密的密码（以$2开头）
      passwordMatch = await bcrypt.compare(password, user.password);
    } else {
      // 如果是明文密码（不推荐，但为了兼容性暂时支持）
      passwordMatch = password === user.password;
    }

    if (!passwordMatch) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '密码错误'
      };
      return;
    }

    // 生成JWT令牌
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role
      },
      JWT_SECRET,
      {
        expiresIn: '24h' // 令牌有效期
      }
    );

    // 返回登录成功信息
    ctx.body = {
      success: true,
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    };

  } catch (error) {
    console.error('Login error:', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '服务器内部错误'
    };
  }
});

// 管理员登出
router.post('/auth/logout', async (ctx) => {
  try {
    // 这里不需要特别的服务器操作，客户端会清除token
    // 可以在这里添加token黑名单等安全措施
    ctx.body = {
      success: true,
      message: '登出成功'
    };
  } catch (error) {
    console.error('Logout error:', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '服务器内部错误'
    };
  }
});

// 获取当前登录的管理员信息（需要身份验证）
router.get('/auth/me', async (ctx) => {
  try {
    // 从请求头中获取token
    const authHeader = ctx.headers.authorization;
    if (!authHeader) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '未提供身份验证令牌'
      };
      return;
    }

    const token = authHeader.split(' ')[1];
    
    // 验证token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '令牌无效或已过期'
      };
      return;
    }

    // 查询管理员信息
    const [users] = await db.execute(
      'SELECT id, username, email, role, created_at, updated_at FROM users WHERE id = ? AND role = ?',
      [decoded.id, 'admin']
    );

    if (users.length === 0) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '管理员不存在'
      };
      return;
    }

    const user = users[0];
    
    // 不返回密码相关信息
    delete user.password;

    ctx.body = {
      success: true,
      message: '获取管理员信息成功',
      user
    };

  } catch (error) {
    console.error('Get admin info error:', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '服务器内部错误'
    };
  }
});

// 修改管理员密码
router.post('/auth/change-password', async (ctx) => {
  try {
    // 从请求头中获取token
    const authHeader = ctx.headers.authorization;
    if (!authHeader) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '未提供身份验证令牌'
      };
      return;
    }

    const token = authHeader.split(' ')[1];
    
    // 验证token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '令牌无效或已过期'
      };
      return;
    }

    const { currentPassword, newPassword } = ctx.request.body;
    
    if (!currentPassword || !newPassword) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: '请输入当前密码和新密码'
      };
      return;
    }

    // 查询管理员信息
    const [users] = await db.execute(
      'SELECT id, password FROM users WHERE id = ? AND role = ?',
      [decoded.id, 'admin']
    );

    if (users.length === 0) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '管理员不存在'
      };
      return;
    }

    const user = users[0];
    
    // 验证当前密码
    let passwordMatch = false;
    if (user.password.startsWith('$2b$')) {
      // 如果是bcrypt加密的密码
      passwordMatch = await bcrypt.compare(currentPassword, user.password);
    } else {
      // 如果是明文密码（不推荐，但为了兼容性暂时支持）
      passwordMatch = currentPassword === user.password;
    }

    if (!passwordMatch) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '当前密码错误'
      };
      return;
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // 更新密码
    await db.execute(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, decoded.id]
    );

    ctx.body = {
      success: true,
      message: '密码修改成功'
    };

  } catch (error) {
    console.error('Change password error:', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '服务器内部错误'
    };
  }
});

// 重置管理员密码（超级管理员操作）
router.post('/auth/reset-password/:userId', async (ctx) => {
  try {
    // 从请求头中获取token
    const authHeader = ctx.headers.authorization;
    if (!authHeader) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '未提供身份验证令牌'
      };
      return;
    }

    const token = authHeader.split(' ')[1];
    
    // 验证token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      ctx.status = 401;
      ctx.body = {
        success: false,
        message: '令牌无效或已过期'
      };
      return;
    }

    // 目前所有管理员都可以重置密码
    // 未来可以添加超级管理员逻辑

    const { userId } = ctx.params;
    const { newPassword } = ctx.request.body;
    
    if (!newPassword) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: '请输入新密码'
      };
      return;
    }

    // 检查目标用户是否存在且是管理员
    const [users] = await db.execute(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [userId, 'admin']
    );

    if (users.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '目标管理员不存在'
      };
      return;
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // 重置密码
    await db.execute(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, userId]
    );

    ctx.body = {
      success: true,
      message: '密码重置成功'
    };

  } catch (error) {
    console.error('Reset password error:', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '服务器内部错误'
    };
  }
});

module.exports = router;