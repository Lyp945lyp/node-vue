const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const cors = require('@koa/cors');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = new Koa();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors()); // 允许跨域请求
app.use(bodyParser()); // 解析请求体

// 错误处理中间件
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    ctx.status = error.status || 500;
    ctx.body = {
      success: false,
      message: error.message || '服务器内部错误'
    };
    ctx.app.emit('error', error, ctx);
  }
});

// 注册路由
app.use(userRoutes.routes());
app.use(userRoutes.allowedMethods());
app.use(productRoutes.routes());
app.use(productRoutes.allowedMethods());
app.use(adminRoutes.routes());
app.use(adminRoutes.allowedMethods());

// 处理未找到的路由
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = {
    success: false,
    message: '请求的资源不存在'
  };
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('API Endpoints:');
  console.log('  GET    /users         - 获取所有用户');
  console.log('  GET    /users/:id     - 获取单个用户');
  console.log('  POST   /users         - 创建新用户');
  console.log('  PUT    /users/:id     - 更新用户信息');
  console.log('  DELETE /users/:id     - 删除用户');
  console.log('  GET    /products      - 获取所有产品');
  console.log('  GET    /products/:id  - 获取单个产品');
  console.log('  POST   /products      - 创建新产品');
  console.log('  PUT    /products/:id  - 更新产品信息');
  console.log('  DELETE /products/:id  - 删除产品');
  console.log('  POST   /api/admin/auth/login         - 管理员登录');
  console.log('  POST   /api/admin/auth/logout        - 管理员登出');
  console.log('  GET    /api/admin/auth/me           - 获取当前管理员信息');
  console.log('  POST   /api/admin/auth/change-password - 修改管理员密码');
  console.log('  POST   /api/admin/auth/reset-password/:userId - 重置管理员密码(超级管理员)');
  console.log('\n注意：请确保MySQL数据库已启动并创建了ecommerce_db数据库');
  console.log('使用server/database/init.sql脚本初始化数据库');
});

// 错误日志
app.on('error', (err, ctx) => {
  console.error('Server error:', err);
});

module.exports = app;