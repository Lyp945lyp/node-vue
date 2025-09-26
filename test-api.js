// 测试API连接和CORS配置
const testApiConnection = async () => {
  try {
    const response = await fetch('http://localhost:3000/users');
    const data = await response.json();
    console.log('API请求成功! 响应数据:', data);
    console.log('CORS配置已正常工作。');
  } catch (error) {
    console.error('API请求失败:', error);
  }
};

testApiConnection();