const axios = require('axios');

// 测试获取管理员信息接口
async function testAdminMe() {
  try {
    console.log('开始测试获取管理员信息API...');
    
    // 这里我们直接使用一个模拟的token，因为登录接口还在修复中
    const mockToken = 'mock-admin-token';
    
    const response = await axios.get('http://localhost:3000/api/admin/auth/me', {
      headers: {
        'Authorization': `Bearer ${mockToken}`
      }
    });
    
    console.log('获取成功！');
    console.log('响应数据:', response.data);
  } catch (error) {
    console.error('获取失败！');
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
  } finally {
    console.log('测试完成');
  }
}

// 运行测试
testAdminMe();