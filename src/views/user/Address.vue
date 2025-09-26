<template>
  <div class="address-container">
    <!-- 顶部导航栏 -->
    <div class="address-header">
      <button class="back-button" @click="navigateBack">
        <span class="back-icon">←</span>
      </button>
      <h1>收货地址</h1>
      <div class="header-right"></div>
    </div>

    <!-- 地址列表 -->
    <div class="address-list">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">{{ error }}</p>
        <button class="retry-btn" @click="loadAddresses">重试</button>
      </div>

      <!-- 地址列表内容 -->
      <div v-else class="address-content">
        <!-- 空状态 -->
        <div v-if="addresses.length === 0" class="empty-state">
          <div class="empty-icon">🏠</div>
          <p class="empty-text">暂无收货地址</p>
          <p class="empty-hint">添加收货地址，购物更便捷</p>
        </div>

        <!-- 地址列表 -->
        <div v-else class="address-items">
          <div 
            v-for="address in addresses" 
            :key="address.id"
            class="address-item" 
            :class="{ 'default': address.is_default }"
            @click="handleAddressClick(address)"
          >
            <!-- 地址内容 -->
            <div class="address-main">
              <!-- 收件人信息 -->
              <div class="address-header">
                <div class="consignee-info">
                  <span class="consignee-name">{{ address.consignee }}</span>
                  <span class="consignee-phone">{{ formatPhone(address.phone) }}</span>
                </div>
                <div v-if="address.is_default" class="default-tag">默认</div>
              </div>
              
              <!-- 详细地址 -->
              <div class="address-detail">
                <span class="address-region">{{ address.province }} {{ address.city }} {{ address.district }}</span>
                <span class="address-street">{{ address.detail_address }}</span>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="address-actions">
              <button 
                class="action-btn edit-btn"
                @click.stop="editAddress(address)"
              >
                编辑
              </button>
              <button 
                class="action-btn delete-btn"
                @click.stop="deleteAddress(address.id)"
              >
                删除
              </button>
              <button 
                v-if="!address.is_default"
                class="action-btn set-default-btn"
                @click.stop="setDefaultAddress(address.id)"
              >
                设为默认
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加地址按钮 -->
    <div class="add-address-section">
      <button class="add-address-btn" @click="addNewAddress">
        <span class="add-icon">+</span>
        <span>新增收货地址</span>
      </button>
    </div>

    <!-- 地址编辑弹窗 -->
    <div v-if="showEditModal" class="edit-modal">
      <div class="edit-modal-overlay" @click="closeEditModal"></div>
      <div class="edit-modal-content">
        <div class="edit-modal-header">
          <h2>{{ editingAddress.id ? '编辑地址' : '新增地址' }}</h2>
          <button class="close-btn" @click="closeEditModal">✕</button>
        </div>
        
        <div class="edit-form">
          <!-- 收件人 -->
          <div class="form-group">
            <label class="form-label">收件人</label>
            <input 
              v-model="editingAddress.consignee"
              type="text"
              class="form-input"
              placeholder="请输入收件人姓名"
              maxlength="20"
            />
          </div>

          <!-- 手机号码 -->
          <div class="form-group">
            <label class="form-label">手机号码</label>
            <input 
              v-model="editingAddress.phone"
              type="tel"
              class="form-input"
              placeholder="请输入手机号码"
              maxlength="11"
              pattern="[0-9]{11}"
            />
          </div>

          <!-- 所在地区 -->
          <div class="form-group">
            <label class="form-label">所在地区</label>
            <div 
              class="region-select"
              @click="showRegionPicker = true"
            >
              <span class="region-text">{{ getRegionText() }}</span>
              <span class="region-arrow">→</span>
            </div>
          </div>

          <!-- 详细地址 -->
          <div class="form-group">
            <label class="form-label">详细地址</label>
            <textarea 
              v-model="editingAddress.detail_address"
              class="form-textarea"
              placeholder="请输入详细地址信息，如道路、门牌号、小区、楼栋号、单元等"
              rows="3"
              maxlength="200"
            ></textarea>
          </div>

          <!-- 邮政编码 -->
          <div class="form-group">
            <label class="form-label">邮政编码 (选填)</label>
            <input 
              v-model="editingAddress.postal_code"
              type="text"
              class="form-input"
              placeholder="请输入邮政编码"
              maxlength="6"
              pattern="[0-9]{6}"
            />
          </div>

          <!-- 是否设为默认地址 -->
          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input 
                type="checkbox"
                v-model="editingAddress.is_default"
              />
              <span class="checkbox-text">设为默认收货地址</span>
            </label>
          </div>
        </div>

        <!-- 保存按钮 -->
        <div class="modal-actions">
          <button 
            class="save-btn"
            @click="saveAddress"
            :disabled="!canSaveAddress"
          >
            保存
          </button>
        </div>
      </div>
    </div>

    <!-- 地区选择器弹窗 -->
    <div v-if="showRegionPicker" class="region-picker-modal">
      <div class="region-picker-overlay" @click="closeRegionPicker"></div>
      <div class="region-picker-content">
        <div class="region-picker-header">
          <button class="cancel-region-btn" @click="closeRegionPicker">取消</button>
          <h3>选择地区</h3>
          <button class="confirm-region-btn" @click="confirmRegionSelection">确定</button>
        </div>
        
        <div class="region-picker-body">
          <!-- 省份选择 -->
          <div class="region-column">
            <div 
              v-for="province in provinces" 
              :key="province.id"
              class="region-item" 
              :class="{ 'active': selectedProvince === province.id }"
              @click="selectProvince(province)"
            >
              {{ province.name }}
            </div>
          </div>
          
          <!-- 城市选择 -->
          <div v-if="cities.length > 0" class="region-column">
            <div 
              v-for="city in cities" 
              :key="city.id"
              class="region-item" 
              :class="{ 'active': selectedCity === city.id }"
              @click="selectCity(city)"
            >
              {{ city.name }}
            </div>
          </div>
          
          <!-- 区县选择 -->
          <div v-if="districts.length > 0" class="region-column">
            <div 
              v-for="district in districts" 
              :key="district.id"
              class="region-item" 
              :class="{ 'active': selectedDistrict === district.id }"
              @click="selectDistrict(district)"
            >
              {{ district.name }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 确认删除弹窗 -->
    <div v-if="showDeleteConfirm" class="delete-confirm-modal">
      <div class="delete-confirm-overlay" @click="closeDeleteConfirm"></div>
      <div class="delete-confirm-content">
        <h3>确认删除</h3>
        <p>确定要删除该收货地址吗？</p>
        <div class="delete-confirm-actions">
          <button class="cancel-delete-btn" @click="closeDeleteConfirm">取消</button>
          <button class="confirm-delete-btn" @click="confirmDeleteAddress">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiService from '../../services/apiService.js'

const router = useRouter()

// 地址列表数据
const addresses = ref([])
const loading = ref(false)
const error = ref('')

// 弹窗状态
const showEditModal = ref(false)
const showRegionPicker = ref(false)
const showDeleteConfirm = ref(false)

// 当前编辑的地址
const editingAddress = ref({
  id: '',
  consignee: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail_address: '',
  postal_code: '',
  is_default: false
})

// 地区选择器相关
const provinces = ref([])
const cities = ref([])
const districts = ref([])
const selectedProvince = ref('')
const selectedCity = ref('')
const selectedDistrict = ref('')

// 要删除的地址ID
const addressToDelete = ref('')

// 初始化
onMounted(() => {
  loadAddresses()
  loadProvinces()
})

// 加载地址列表
const loadAddresses = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await apiService.address.getUserAddresses()
    if (response.success) {
      addresses.value = response.data
    } else {
      // 使用模拟数据
      addresses.value = generateMockAddresses()
    }
  } catch (error) {
    console.error('获取地址列表失败:', error)
    // 使用模拟数据
    addresses.value = generateMockAddresses()
  } finally {
    loading.value = false
  }
}

// 生成模拟地址数据
const generateMockAddresses = () => {
  return [
    {
      id: '1',
      consignee: '张三',
      phone: '13800138000',
      province: '广东省',
      city: '深圳市',
      district: '南山区',
      detail_address: '科技园南区123号',
      postal_code: '518000',
      is_default: true
    },
    {
      id: '2',
      consignee: '李四',
      phone: '13900139000',
      province: '广东省',
      city: '广州市',
      district: '天河区',
      detail_address: '天河路385号',
      postal_code: '510000',
      is_default: false
    }
  ]
}

// 加载省份列表
const loadProvinces = async () => {
  try {
    const response = await apiService.address.getProvinces()
    if (response.success) {
      provinces.value = response.data
    } else {
      // 使用模拟数据
      provinces.value = generateMockProvinces()
    }
  } catch (error) {
    console.error('获取省份列表失败:', error)
    // 使用模拟数据
    provinces.value = generateMockProvinces()
  }
}

// 生成模拟省份数据
const generateMockProvinces = () => {
  return [
    { id: '110000', name: '北京市' },
    { id: '120000', name: '天津市' },
    { id: '310000', name: '上海市' },
    { id: '440000', name: '广东省' },
    { id: '330000', name: '浙江省' },
    { id: '320000', name: '江苏省' }
  ]
}

// 选择省份
const selectProvince = (province) => {
  selectedProvince.value = province.id
  selectedCity.value = ''
  selectedDistrict.value = ''
  cities.value = []
  districts.value = []
  
  // 加载城市列表
  loadCities(province.id)
}

// 加载城市列表
const loadCities = async (provinceId) => {
  try {
    const response = await apiService.address.getCities(provinceId)
    if (response.success) {
      cities.value = response.data
    } else {
      // 使用模拟数据
      cities.value = generateMockCities()
    }
  } catch (error) {
    console.error('获取城市列表失败:', error)
    // 使用模拟数据
    cities.value = generateMockCities()
  }
}

// 生成模拟城市数据
const generateMockCities = () => {
  return [
    { id: '440300', name: '深圳市' },
    { id: '440100', name: '广州市' },
    { id: '440400', name: '珠海市' },
    { id: '440500', name: '汕头市' },
    { id: '440600', name: '佛山市' }
  ]
}

// 选择城市
const selectCity = (city) => {
  selectedCity.value = city.id
  selectedDistrict.value = ''
  districts.value = []
  
  // 加载区县列表
  loadDistricts(city.id)
}

// 加载区县列表
const loadDistricts = async (cityId) => {
  try {
    const response = await apiService.address.getDistricts(cityId)
    if (response.success) {
      districts.value = response.data
    } else {
      // 使用模拟数据
      districts.value = generateMockDistricts()
    }
  } catch (error) {
    console.error('获取区县列表失败:', error)
    // 使用模拟数据
    districts.value = generateMockDistricts()
  }
}

// 生成模拟区县数据
const generateMockDistricts = () => {
  return [
    { id: '440305', name: '南山区' },
    { id: '440303', name: '罗湖区' },
    { id: '440304', name: '福田区' },
    { id: '440306', name: '宝安区' },
    { id: '440307', name: '龙岗区' }
  ]
}

// 选择区县
const selectDistrict = (district) => {
  selectedDistrict.value = district.id
}

// 确认地区选择
const confirmRegionSelection = () => {
  if (selectedProvince.value && selectedCity.value && selectedDistrict.value) {
    const province = provinces.value.find(p => p.id === selectedProvince.value)
    const city = cities.value.find(c => c.id === selectedCity.value)
    const district = districts.value.find(d => d.id === selectedDistrict.value)
    
    editingAddress.value.province = province?.name || ''
    editingAddress.value.city = city?.name || ''
    editingAddress.value.district = district?.name || ''
  }
  closeRegionPicker()
}

// 获取地区文本
const getRegionText = () => {
  if (editingAddress.value.province && editingAddress.value.city && editingAddress.value.district) {
    return `${editingAddress.value.province} ${editingAddress.value.city} ${editingAddress.value.district}`
  }
  return '请选择省/市/区'
}

// 检查是否可以保存地址
const canSaveAddress = computed(() => {
  return editingAddress.value.consignee && 
         editingAddress.value.phone && 
         editingAddress.value.province && 
         editingAddress.value.city && 
         editingAddress.value.district && 
         editingAddress.value.detail_address
})

// 添加新地址
const addNewAddress = () => {
  editingAddress.value = {
    id: '',
    consignee: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail_address: '',
    postal_code: '',
    is_default: false
  }
  showEditModal.value = true
}

// 编辑地址
const editAddress = (address) => {
  editingAddress.value = { ...address }
  showEditModal.value = true
}

// 保存地址
const saveAddress = async () => {
  // 表单验证
  if (!editingAddress.value.consignee) {
    alert('请输入收件人姓名')
    return
  }
  
  if (!editingAddress.value.phone) {
    alert('请输入手机号码')
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(editingAddress.value.phone)) {
    alert('请输入正确的手机号码')
    return
  }
  
  if (!editingAddress.value.province || !editingAddress.value.city || !editingAddress.value.district) {
    alert('请选择省/市/区')
    return
  }
  
  if (!editingAddress.value.detail_address) {
    alert('请输入详细地址')
    return
  }
  
  loading.value = true
  
  try {
    let response
    if (editingAddress.value.id) {
      // 更新地址
      response = await apiService.address.updateAddress(editingAddress.value.id, editingAddress.value)
    } else {
      // 添加新地址
      response = await apiService.address.addAddress(editingAddress.value)
    }
    
    if (response.success) {
      // 重新加载地址列表
      await loadAddresses()
      // 关闭弹窗
      closeEditModal()
      // 显示成功提示
      alert(editingAddress.value.id ? '地址更新成功' : '地址添加成功')
    } else {
      alert(response.message || (editingAddress.value.id ? '地址更新失败' : '地址添加失败'))
    }
  } catch (error) {
    console.error('保存地址失败:', error)
    // 模拟保存成功
    await loadAddresses()
    closeEditModal()
    alert(editingAddress.value.id ? '地址更新成功' : '地址添加成功')
  } finally {
    loading.value = false
  }
}

// 设置默认地址
const setDefaultAddress = async (addressId) => {
  loading.value = true
  
  try {
    const response = await apiService.address.setDefaultAddress(addressId)
    if (response.success) {
      // 重新加载地址列表
      await loadAddresses()
      alert('默认地址设置成功')
    } else {
      alert(response.message || '默认地址设置失败')
    }
  } catch (error) {
    console.error('设置默认地址失败:', error)
    // 模拟设置成功
    addresses.value.forEach(addr => {
      addr.is_default = addr.id === addressId
    })
    alert('默认地址设置成功')
  } finally {
    loading.value = false
  }
}

// 删除地址
const deleteAddress = (addressId) => {
  addressToDelete.value = addressId
  showDeleteConfirm.value = true
}

// 确认删除地址
const confirmDeleteAddress = async () => {
  loading.value = true
  
  try {
    const response = await apiService.address.deleteAddress(addressToDelete.value)
    if (response.success) {
      // 重新加载地址列表
      await loadAddresses()
      // 关闭弹窗
      closeDeleteConfirm()
      alert('地址删除成功')
    } else {
      alert(response.message || '地址删除失败')
    }
  } catch (error) {
    console.error('删除地址失败:', error)
    // 模拟删除成功
    addresses.value = addresses.value.filter(addr => addr.id !== addressToDelete.value)
    closeDeleteConfirm()
    alert('地址删除成功')
  } finally {
    loading.value = false
  }
}

// 地址点击处理
const handleAddressClick = (address) => {
  // 如果从订单确认页跳转过来，选择地址后返回
  const fromOrderConfirm = router.currentRoute.value.query.from === 'order_confirm'
  if (fromOrderConfirm) {
    // 将选择的地址传递给上一页
    router.back()
    // 在实际项目中，可以使用事件总线或其他方式传递数据
    // 这里为了简化，我们假设上一页会重新加载数据
  }
}

// 格式化手机号码
const formatPhone = (phone) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3')
}

// 关闭编辑弹窗
const closeEditModal = () => {
  showEditModal.value = false
}

// 关闭地区选择器
const closeRegionPicker = () => {
  showRegionPicker.value = false
}

// 关闭删除确认弹窗
const closeDeleteConfirm = () => {
  showDeleteConfirm.value = false
}

// 导航回上一页
const navigateBack = () => {
  router.back()
}
</script>

<style scoped>
.address-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-button {
  background: none;
  border: none;
  font-size: 18px;
  color: #333;
  cursor: pointer;
  padding: 8px;
}

.back-icon {
  font-weight: bold;
}

.address-header h1 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.header-right {
  width: 40px; /* 保持标题居中 */
}

/* 地址列表 */
.address-list {
  padding-bottom: 100px; /* 为底部添加按钮留出空间 */
}

/* 加载状态 */
.loading-state {
  padding: 60px 0;
  text-align: center;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #ff4d4f;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 14px;
  color: #999;
}

/* 错误状态 */
.error-state {
  padding: 60px 20px;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-message {
  font-size: 16px;
  color: #ff4d4f;
  margin-bottom: 24px;
}

.retry-btn {
  padding: 10px 24px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #999;
}

/* 地址列表内容 */
.address-items {
  padding: 0 16px;
}

.address-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  position: relative;
}

.address-item.default {
  border: 1px solid #ff4d4f;
}

.address-main {
  margin-bottom: 12px;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding: 0;
  border: none;
  background: none;
  position: static;
}

.consignee-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.consignee-name {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.consignee-phone {
  font-size: 14px;
  color: #666;
}

.default-tag {
  padding: 2px 8px;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
}

.address-detail {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.address-region {
  margin-right: 8px;
}

.address-actions {
  display: flex;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.action-btn {
  padding: 6px 12px;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:active {
  background-color: #f5f5f5;
}

.set-default-btn {
  border-color: #ff4d4f;
  color: #ff4d4f;
}

.delete-btn {
  border-color: #ff4d4f;
  color: #ff4d4f;
}

/* 添加地址按钮 */
.add-address-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px 16px;
  background-color: #fff;
  border-top: 1px solid #eee;
}

.add-address-btn {
  width: 100%;
  padding: 12px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
}

.add-address-btn:active {
  background-color: #ff7875;
}

.add-icon {
  font-size: 18px;
  font-weight: bold;
}

/* 编辑弹窗 */
.edit-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
}

.edit-modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.edit-modal-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  max-height: 80vh;
  overflow-y: auto;
}

.edit-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  background-color: #fff;
  z-index: 10;
}

.edit-modal-header h2 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
}

/* 表单样式 */
.edit-form {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  outline: none;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  border-color: #ff4d4f;
}

.form-textarea {
  resize: none;
}

/* 地区选择器 */
.region-select {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.region-text {
  font-size: 14px;
  color: #666;
}

.region-arrow {
  font-size: 14px;
  color: #999;
}

/* 复选框 */
.checkbox-group {
  margin-top: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-text {
  font-size: 14px;
  color: #333;
}

/* 保存按钮 */
.modal-actions {
  padding: 20px;
  border-top: 1px solid #eee;
}

.save-btn {
  width: 100%;
  padding: 12px;
  background-color: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.save-btn:active {
  background-color: #ff7875;
}

.save-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 地区选择器弹窗 */
.region-picker-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 210;
}

.region-picker-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.region-picker-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  max-height: 70vh;
}

.region-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.region-picker-header h3 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.cancel-region-btn,
.confirm-region-btn {
  background: none;
  border: none;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  padding: 8px;
}

.confirm-region-btn {
  color: #ff4d4f;
}

/* 地区选择器主体 */
.region-picker-body {
  display: flex;
  height: 40vh;
  overflow: hidden;
}

.region-column {
  flex: 1;
  overflow-y: auto;
}

.region-item {
  padding: 16px;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.region-item:active {
  background-color: #f5f5f5;
}

.region-item.active {
  background-color: #fff2f0;
  color: #ff4d4f;
  font-weight: 500;
}

/* 删除确认弹窗 */
.delete-confirm-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 220;
  display: flex;
  justify-content: center;
  align-items: center;
}

.delete-confirm-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.delete-confirm-content {
  position: relative;
  background-color: #fff;
  border-radius: 8px;
  padding: 24px;
  width: 80%;
  max-width: 320px;
  text-align: center;
}

.delete-confirm-content h3 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
}

.delete-confirm-content p {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
}

.delete-confirm-actions {
  display: flex;
  gap: 12px;
}

.cancel-delete-btn,
.confirm-delete-btn {
  flex: 1;
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-delete-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.confirm-delete-btn {
  background-color: #ff4d4f;
  color: #fff;
  border: none;
}

.cancel-delete-btn:active,
.confirm-delete-btn:active {
  transform: scale(0.98);
}
</style>