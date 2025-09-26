-- 创建电子商务商城数据库
CREATE DATABASE IF NOT EXISTS ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE ecommerce_db;

-- 1. 用户表 - 存储用户信息
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  avatar VARCHAR(255),
  address TEXT,
  role ENUM('user', 'admin') DEFAULT 'user',
  member_level ENUM('bronze', 'silver', 'gold', 'platinum') DEFAULT 'bronze',
  points INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

-- 2. 商品分类表
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  parent_id INT,
  level INT DEFAULT 1,
  icon VARCHAR(255),
  sort_order INT DEFAULT 0,
  status TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 3. 品牌表
CREATE TABLE IF NOT EXISTS brands (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  logo VARCHAR(255),
  description TEXT,
  sort_order INT DEFAULT 0,
  status TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. 商品表
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  short_description VARCHAR(500),
  category_id INT,
  brand_id INT,
  original_price DECIMAL(10, 2) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  sales INT DEFAULT 0,
  rating DECIMAL(3, 2) DEFAULT 5.0,
  images TEXT,
  status TINYINT DEFAULT 1,
  is_hot TINYINT DEFAULT 0,
  is_new TINYINT DEFAULT 0,
  is_recommend TINYINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
);

-- 5. 商品SKU表
CREATE TABLE IF NOT EXISTS product_skus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  attributes TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  sku_image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_attributes (product_id, attributes(700))
);

-- 6. 购物车表
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  sku_id INT,
  quantity INT NOT NULL DEFAULT 1,
  selected TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (sku_id) REFERENCES product_skus(id) ON DELETE CASCADE,
  UNIQUE KEY unique_cart_item (user_id, product_id, sku_id)
);

-- 7. 订单表
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  actual_amount DECIMAL(10, 2) NOT NULL,
  shipping_fee DECIMAL(10, 2) DEFAULT 0,
  status ENUM('pending_payment', 'pending_shipment', 'shipped', 'delivered', 'cancelled', 'completed') DEFAULT 'pending_payment',
  payment_method ENUM('wechat', 'alipay', 'credit_card') DEFAULT 'wechat',
  payment_time TIMESTAMP,
  shipping_address TEXT NOT NULL,
  recipient_name VARCHAR(100) NOT NULL,
  recipient_phone VARCHAR(20) NOT NULL,
  remark TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. 订单商品表
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  sku_id INT,
  product_name VARCHAR(100) NOT NULL,
  product_image VARCHAR(255),
  sku_attributes TEXT,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (sku_id) REFERENCES product_skus(id) ON DELETE SET NULL
);

-- 9. 商品评价表
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  order_id INT NOT NULL,
  rating INT NOT NULL,
  content TEXT,
  images TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 10. 促销活动表
CREATE TABLE IF NOT EXISTS promotions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type ENUM('flash_sale', 'group_buy', 'discount', 'coupon') NOT NULL,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  rules TEXT NOT NULL,
  status TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 11. 优惠券表
CREATE TABLE IF NOT EXISTS coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE,
  type ENUM('fixed', 'percentage') NOT NULL,
  value DECIMAL(10, 2) NOT NULL,
  min_amount DECIMAL(10, 2) DEFAULT 0,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  status TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 12. 用户优惠券表
CREATE TABLE IF NOT EXISTS user_coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  coupon_id INT NOT NULL,
  status ENUM('available', 'used', 'expired') DEFAULT 'available',
  received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  used_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_coupon (user_id, coupon_id)
);

-- 13. 收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_favorite (user_id, product_id)
);

-- 14. 搜索历史表
CREATE TABLE IF NOT EXISTS search_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  keyword VARCHAR(100) NOT NULL,
  search_count INT DEFAULT 1,
  last_searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 15. 系统配置表
CREATE TABLE IF NOT EXISTS system_configs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  key_name VARCHAR(50) NOT NULL UNIQUE,
  value TEXT,
  description VARCHAR(255),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 插入初始数据
-- 插入管理员用户
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@example.com', '$2a$10$J9WwCz8J21qf6gCz4yZ4.eJ0Qf0t5x4G2s5D7s8K9l0P2a1Q7c3v', 'admin'),
('user1', 'user1@example.com', '$2a$10$J9WwCz8J21qf6gCz4yZ4.eJ0Qf0t5x4G2s5D7s8K9l0P2a1Q7c3v', 'user');

-- 插入分类数据
INSERT INTO categories (name, parent_id, level) VALUES 
('电子产品', NULL, 1),
('手机', 1, 2),
('电脑', 1, 2),
('服装', NULL, 1),
('男装', 4, 2),
('女装', 4, 2),
('家居', NULL, 1),
('厨房用品', 7, 2),
('卧室用品', 7, 2);

-- 插入品牌数据
INSERT INTO brands (name) VALUES 
('苹果'),
('三星'),
('华为'),
('小米'),
('耐克'),
('阿迪达斯'),
('优衣库'),
('宜家');

-- 插入商品数据
INSERT INTO products (name, description, short_description, category_id, brand_id, original_price, price, stock, sales, images, is_hot, is_new, is_recommend) VALUES 
('iPhone 15 Pro', '全新iPhone 15 Pro，搭载A17 Pro芯片，性能强劲。', '全新iPhone 15 Pro，A17 Pro芯片，超强性能', 2, 1, 8999.00, 8699.00, 100, 500, '["https://example.com/iphone15pro1.jpg", "https://example.com/iphone15pro2.jpg"]', 1, 1, 1),
('小米14 Pro', '小米14 Pro，徕卡光学镜头，骁龙8 Gen 3处理器。', '小米14 Pro，徕卡光学镜头，骁龙8 Gen 3', 2, 4, 5999.00, 5699.00, 150, 300, '["https://example.com/xiaomi14pro1.jpg", "https://example.com/xiaomi14pro2.jpg"]', 1, 1, 1),
('Nike Air Jordan 1', '经典款Nike Air Jordan 1篮球鞋，舒适透气。', '经典Nike Air Jordan 1，舒适透气', 5, 5, 1299.00, 999.00, 200, 800, '["https://example.com/aj1_1.jpg", "https://example.com/aj1_2.jpg"]', 1, 0, 1),
('北欧风格沙发', '简约北欧风格沙发，舒适耐用，适合现代家居。', '北欧风格沙发，简约舒适', 7, 8, 3999.00, 3699.00, 30, 50, '["https://example.com/sofa1.jpg", "https://example.com/sofa2.jpg"]', 0, 1, 0),
('MacBook Pro 14', 'Apple MacBook Pro 14英寸，M3 Pro芯片，16GB内存。', 'MacBook Pro 14英寸，M3 Pro芯片', 3, 1, 12999.00, 12499.00, 40, 100, '["https://example.com/macbook14_1.jpg", "https://example.com/macbook14_2.jpg"]', 1, 0, 1);

-- 插入商品SKU数据
INSERT INTO product_skus (product_id, attributes, price, stock) VALUES 
(1, '{"颜色":"暗夜紫", "内存":"128GB"}', 8699.00, 50),
(1, '{"颜色":"暗夜紫", "内存":"256GB"}', 9399.00, 30),
(1, '{"颜色":"银色", "内存":"128GB"}', 8699.00, 20),
(2, '{"颜色":"钛金黑", "内存":"12GB+256GB"}', 5699.00, 80),
(2, '{"颜色":"钛金黑", "内存":"16GB+512GB"}', 6399.00, 70);

-- 插入促销活动数据
INSERT INTO promotions (name, type, start_time, end_time, rules) VALUES 
('双11限时特惠', 'discount', '2024-11-11 00:00:00', '2024-11-11 23:59:59', '{"discount_rate": 0.8, "min_amount": 1000}'),
('新年闪购', 'flash_sale', '2025-01-01 00:00:00', '2025-01-01 23:59:59', '{"products": [1, 2], "discount_rate": 0.7, "limit": 100}');

-- 插入优惠券数据
INSERT INTO coupons (name, code, type, value, min_amount, start_time, end_time) VALUES 
('满1000减100', 'FULL1000OFF100', 'fixed', 100.00, 1000.00, '2024-01-01 00:00:00', '2024-12-31 23:59:59'),
('全场9折券', 'ALL90OFF', 'percentage', 10.00, 0.00, '2024-01-01 00:00:00', '2024-12-31 23:59:59');

-- 插入系统配置数据
INSERT INTO system_configs (key_name, value, description) VALUES 
('site_name', '移动购物商城', '网站名称'),
('site_logo', 'https://example.com/logo.png', '网站Logo'),
('customer_service_phone', '400-123-4567', '客服电话'),
('shipping_fee_threshold', '299', '免运费门槛');

-- 创建触发器：更新订单状态时自动更新时间戳
CREATE TRIGGER update_order_timestamp
BEFORE UPDATE ON orders
FOR EACH ROW
SET NEW.updated_at = CURRENT_TIMESTAMP;

-- 创建视图：订单详情视图
CREATE VIEW order_details AS
SELECT 
  o.id, 
  o.order_no, 
  o.user_id, 
  o.total_amount, 
  o.actual_amount, 
  o.shipping_fee, 
  o.status, 
  o.payment_method, 
  o.payment_time, 
  o.shipping_address, 
  o.recipient_name, 
  o.recipient_phone, 
  o.remark, 
  o.created_at, 
  o.updated_at,
  u.username,
  u.email
FROM orders o
JOIN users u ON o.user_id = u.id;

-- 创建索引：优化查询性能
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_brand_id ON products(brand_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);

-- 显示创建结果
SELECT '电子商务商城数据库初始化完成！' AS result;