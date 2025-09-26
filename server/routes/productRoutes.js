const Router = require('koa-router');
const db = require('../config/db');

const router = new Router();

// 获取所有产品
router.get('/products', async (ctx) => {
  try {
    const [products] = await db.query('SELECT id, name, description, price, stock, created_at FROM products');
    ctx.status = 200;
    ctx.body = {
      success: true,
      data: products
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '获取产品列表失败',
      error: error.message
    };
  }
});

// 获取单个产品
router.get('/products/:id', async (ctx) => {
  try {
    const { id } = ctx.params;
    const [products] = await db.query('SELECT id, name, description, price, stock, created_at FROM products WHERE id = ?', [id]);
    
    if (products.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '产品不存在'
      };
      return;
    }
    
    ctx.status = 200;
    ctx.body = {
      success: true,
      data: products[0]
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '获取产品信息失败',
      error: error.message
    };
  }
});

// 创建新产品
router.post('/products', async (ctx) => {
  try {
    const { name, description, price, stock } = ctx.request.body;
    
    // 简单验证
    if (!name || !price) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: '名称和价格为必填字段'
      };
      return;
    }
    
    // 插入产品数据
    const [result] = await db.query(
      'INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)',
      [name, description || '', price, stock || 0]
    );
    
    ctx.status = 201;
    ctx.body = {
      success: true,
      message: '产品创建成功',
      data: {
        id: result.insertId,
        name,
        description,
        price,
        stock
      }
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '创建产品失败',
      error: error.message
    };
  }
});

// 更新产品
router.put('/products/:id', async (ctx) => {
  try {
    const { id } = ctx.params;
    const { name, description, price, stock } = ctx.request.body;
    
    // 检查产品是否存在
    const [products] = await db.query('SELECT id FROM products WHERE id = ?', [id]);
    if (products.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '产品不存在'
      };
      return;
    }
    
    // 更新产品信息
    await db.query(
      'UPDATE products SET name = ?, description = ?, price = ?, stock = ? WHERE id = ?',
      [name, description, price, stock, id]
    );
    
    ctx.status = 200;
    ctx.body = {
      success: true,
      message: '产品信息更新成功'
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '更新产品信息失败',
      error: error.message
    };
  }
});

// 删除产品
router.delete('/products/:id', async (ctx) => {
  try {
    const { id } = ctx.params;
    
    // 检查产品是否存在
    const [products] = await db.query('SELECT id FROM products WHERE id = ?', [id]);
    if (products.length === 0) {
      ctx.status = 404;
      ctx.body = {
        success: false,
        message: '产品不存在'
      };
      return;
    }
    
    // 删除产品
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    
    ctx.status = 200;
    ctx.body = {
      success: true,
      message: '产品删除成功'
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: '删除产品失败',
      error: error.message
    };
  }
});

module.exports = router;