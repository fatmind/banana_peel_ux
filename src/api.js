/**
 * API 服务层
 * 后端地址: http://47.110.47.48:8080
 * 本地开发时请手动修改 API_BASE 为本地代理地址
 */

const API_BASE = 'http://47.84.118.138:8080';
// const API_BASE = 'https://1d.alibaba-inc.com/api/oneday-proxy/http%3A%2F%2F47.110.47.48%3A8080';
// const API_BASE = 'http://localhost:8080';

// 获取用户ID（登录后存储在 localStorage）
export const getUserId = () => {
  return localStorage.getItem('userId');
};

// 设置用户ID
export const setUserId = (id) => {
  localStorage.setItem('userId', id);
};

// 通用请求封装
const request = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    'X-User-Id': getUserId(),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  
  // 处理401未登录错误
  if (!data.success && data.code === '401') {
    // 清除本地登录信息
    localStorage.removeItem('userId');
    // 触发全局401事件，通知App跳转登录页
    window.dispatchEvent(new CustomEvent('unauthorized'));
    throw new Error(data.message || '用户未登录，请先登录');
  }
  
  if (!data.success) {
    throw new Error(data.message || '请求失败');
  }
  
  return data.data;
};

/**
 * 获取梗图列表
 * GET /api/meme/list
 * @returns {Promise<Array>} MemeWithRoomDTO[]
 */
export const getMemeList = () => {
  return request('/api/meme/list');
};

/**
 * 发布梗图
 * POST /api/meme/publish
 * @param {string} inputText - 用户输入文字
 * @param {File} file - 图片文件对象
 * @returns {Promise<Object>} MemeDTO
 */
export const publishMeme = async (inputText, file) => {
  // 将图片文件转换为 Base64
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // 去除 data:image/...;base64, 前缀，只保留纯 Base64 字符串
      const result = reader.result.split(',')[1];
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // 使用 JSON 方式发送请求
  const response = await fetch(`${API_BASE}/api/meme/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': getUserId(),
    },
    body: JSON.stringify({
      inputText,
      inputImgBase64: base64,
    }),
  });

  const data = await response.json();
  
  // 处理401未登录错误
  if (!data.success && data.code === '401') {
    localStorage.removeItem('userId');
    window.dispatchEvent(new CustomEvent('unauthorized'));
    throw new Error(data.message || '用户未登录，请先登录');
  }
  
  if (!data.success) {
    throw new Error(data.message || '发布失败');
  }
  
  return data.data;
};

/**
 * 梗图互动（敬一杯/递纸巾）
 * POST /api/meme/interact
 * @param {number} memeId - 梗图ID
 * @param {string} type - TOAST | TISSUE
 * @returns {Promise<string>} 互动反馈文案
 */
export const interactMeme = (memeId, type) => {
  return request('/api/meme/interact', {
    method: 'POST',
    body: JSON.stringify({ memeId, type }),
  });
};

/**
 * 扔进火堆
 * POST /api/meme/throw
 * @param {number} memeId - 梗图ID
 * @returns {Promise<boolean>}
 */
export const throwIntoFire = (memeId) => {
  return request('/api/meme/throw', {
    method: 'POST',
    body: JSON.stringify({ memeId }),
  });
};

/**
 * 用户登录
 * POST /api/user/login
 * @param {string} phone - 手机号
 * @param {string} code - 验证码
 * @returns {Promise<string>} 用户ID (Token)
 */
export const login = async (phone, code) => {
  const response = await fetch(`${API_BASE}/api/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, code }),
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.message || '登录失败');
  }
  // 登录成功后保存用户ID
  setUserId(data.data);
  return data.data;
};

/**
 * 获取当前用户信息
 * GET /api/user/info
 * @returns {Promise<Object>} UserDTO
 */
export const getUserInfo = () => {
  return request('/api/user/info');
};

/**
 * 获取吸烟室列表
 * GET /api/room/list
 * @returns {Promise<Array>} RoomWithMemesDTO[]
 */
export const getRoomList = () => {
  return request('/api/room/list');
};

/**
 * 获取吸烟室详情
 * GET /api/room/{id}
 * @param {number} roomId - 吸烟室ID
 * @returns {Promise<Object>} RoomWithMemesDTO (含 memes 和 chatRecords)
 */
export const getRoomDetail = (roomId) => {
  return request(`/api/room/${roomId}`);
};

/**
 * 发送聊天消息
 * POST /api/room/chat
 * @param {number} roomId - 吸烟室ID
 * @param {string} content - 消息内容
 * @returns {Promise<Object>} ChatRecordDTO
 */
export const sendChatMessage = (roomId, content) => {
  return request('/api/room/chat', {
    method: 'POST',
    body: JSON.stringify({ roomId, content }),
  });
};
