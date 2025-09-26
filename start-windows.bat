@echo off

REM 启动前后端服务器的批处理文件
REM 注意：请确保MySQL服务已启动

echo 正在启动前端开发服务器...
start cmd /k "npm run dev"

echo 等待2秒，确保前端服务器有足够的启动时间...
timeout /t 2 /nobreak >nul

echo 正在启动后端开发服务器...
start cmd /k "cd server && npm run dev"

echo 前后端服务器已启动！
echo 前端访问地址: http://localhost:5173
echo 后端API地址: http://localhost:3000
echo 按任意键关闭此窗口...
pause >nul