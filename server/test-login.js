const axios = require('axios');

// 测试管理员登录API
async function testAdminLogin() {
  try {
    const response = await axios.post('http://localhost:3000/api/admin/auth/login', {
      username: 'admin',
      password: '123456'
    });
    
    console.log('登录成功！');
    console.log('响应数据:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('登录失败！');
    if (error.response) {
      // 服务器返回了错误状态码
      console.error('状态码:', error.response.status);
      console.error('错误信息:', error.response.data);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.error('没有收到响应:', error.request);
    } else {
      // 其他错误
      console.error('请求配置错误:', error.message);
    }
  }
}

// 运行测试
console.log('开始测试管理员登录API...');
testAdminLogin().then(() => {
  console.log('测试完成');
});