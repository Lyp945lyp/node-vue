# Vue3 + Vite + Node.js + MySQL 全栈项目

这是一个完整的前后端分离项目示例，使用 Vue3 + Vite 构建前端，Node.js + Koa 构建后端，MySQL 作为数据存储。

## 技术栈

### 前端
- Vue 3
- Vite
- JavaScript

### 后端
- Node.js
- Koa.js
- MySQL
- Koa-router
- Koa-bodyparser
- MySQL2
- CORS

## 项目结构

```
├── .env                # 前端环境配置
├── .gitignore          # Git忽略文件
├── README.md           # 项目说明文档
├── index.html          # HTML入口文件
├── package.json        # 前端依赖配置
├── public/             # 静态资源目录
├── src/                # 前端源码目录
│   ├── App.vue         # 主应用组件
│   ├── assets/         # 资源文件
│   ├── components/     # 组件目录
│   ├── main.js         # 前端入口文件
│   └── style.css       # 全局样式
├── vite.config.js      # Vite配置文件
└── server/             # 后端源码目录
    ├── config/         # 配置文件目录
    │   └── db.js       # 数据库配置
    ├── database/       # 数据库相关文件
    │   └── init.sql    # 数据库初始化脚本
    ├── routes/         # 路由文件目录
    │   ├── userRoutes.js   # 用户相关路由
    │   └── productRoutes.js # 产品相关路由
    ├── package.json    # 后端依赖配置
    └── server.js       # 后端服务器入口文件
```

## 环境要求

- Node.js 14+ 
- MySQL 5.7+ 

## 安装步骤

### 1. 克隆或下载项目

### 2. 安装前端依赖

```bash
npm install
```

### 3. 安装后端依赖

```bash
cd server
npm install
```

## 数据库配置

1. 确保MySQL服务已启动
2. 使用提供的初始化脚本创建数据库和表：

   **Windows命令提示符（CMD）用户：**
   ```bash
   cd server/database
   init-database.bat
   ```

   **PowerShell用户：**
   ```powershell
   cd server/database
   .\init-database.ps1
   ```

   > 注意：直接在PowerShell中使用 `mysql -u root -p < server/database/init.sql` 可能会失败，因为PowerShell的重定向操作符语法不同。请使用我们提供的专用脚本。

3. 修改数据库连接配置（如有需要）：
   编辑 `server/config/db.js` 文件，更新数据库连接参数

## 运行项目

### 前端开发服务器

在项目根目录下运行：

```bash
npm run dev
```

前端服务器将在 http://localhost:5173 启动

### 后端开发服务器

在项目根目录下运行：

```bash
cd server
npm run dev
```

后端服务器将在 http://localhost:3000 启动

## API 端点

### 用户相关
- `GET /users` - 获取所有用户列表
- `GET /users/:id` - 获取单个用户详情
- `POST /users` - 创建新用户
- `PUT /users/:id` - 更新用户信息
- `DELETE /users/:id` - 删除用户

### 产品相关
- `GET /products` - 获取所有产品列表
- `GET /products/:id` - 获取单个产品详情
- `POST /products` - 创建新产品
- `PUT /products/:id` - 更新产品信息
- `DELETE /products/:id` - 删除产品

## 注意事项

1. 确保在启动前后端之前，MySQL服务已正常运行
2. 首次运行时需要先执行数据库初始化脚本
3. 开发环境下，前端通过Vite的环境变量连接后端API
4. 实际部署时，需要根据环境修改相应的配置参数
5. 该项目仅作为示例，实际生产环境中应添加适当的安全措施，如数据验证、密码加密等


<!-- 查看前端开发服务器端口 -->
cd d:\selfProject\node-vue ; netstat -ano | findstr 5173
  TCP    [::1]:5173             [::]:0                 LISTENING       3528


<!-- 启动项目 -->
Start-Process -FilePath start-windows.bat -WorkingDirectory d:\selfProject\node-vue

<!-- 初始化数据库 -->
Start-Process -FilePath init-database.bat -WorkingDirectory d:\selfProject\node-vue\server\database -Wait


<!-- 创建数据库 -->
 node .\create-db3.js

<!-- 测试数据库连接 -->
node test-db-connection.js  
