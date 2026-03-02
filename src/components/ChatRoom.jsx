import React, { useState, useEffect, useRef } from 'react';
import { getRoomDetail, getUserId, sendChatMessage } from '../api';

const ChatRoom = ({ roomId, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [roomInfo, setRoomInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState("");
  const [timeLeft, setTimeLeft] = useState(8 * 60); // 默认8分钟
  const currentUserId = getUserId();

  // 生成随机位置
  const getRandomPosition = () => {
    const x = 10 + Math.random() * 80;
    const y = 25 + Math.random() * 30;
    const rotate = -8 + Math.random() * 16;
    const scale = 0.85 + Math.random() * 0.2;
    return { x, y, rotate, scale };
  };

  // 检查碰撞
  const checkCollision = (x, y, existingPositions) => {
    // 阈值：x 轴 15%，y 轴 10% (避免完全重叠)
    const thresholdX = 15;
    const thresholdY = 10;
    
    for (const pos of existingPositions) {
      if (Math.abs(x - pos.x) < thresholdX && Math.abs(y - pos.y) < thresholdY) {
        return true; // 发生碰撞
      }
    }
    return false;
  };

  // 生成安全随机位置
  const getSafeRandomPosition = (existingPositions = []) => {
    let attempts = 0;
    let position;
    
    do {
      position = getRandomPosition();
      attempts++;
    } while (checkCollision(position.x, position.y, existingPositions) && attempts < 20); // 最多尝试20次
    
    return position;
  };

  // 更新消息列表（Diff 算法）
  const updateMessages = (newRecords) => {
    setMessages(prevMessages => {
      const prevMsgMap = new Map(prevMessages.map(m => [m.id, m]));
      const existingPositions = [];
      
      // 预处理：标记新旧，并保留旧消息的位置信息
      const processedRecords = newRecords.map(record => {
        if (prevMsgMap.has(record.id)) {
           // 复用旧消息的位置和状态
           return { ...prevMsgMap.get(record.id), _isOld: true };
        }
        // 新消息对象
        return {
            id: record.id,
            text: record.content,
            user: `用户${record.userId}`,
            isMe: String(record.userId) === String(currentUserId),
            type: record.type,
            _isOld: false
        };
      });

      // 第一轮：收集被保留的旧消息的位置，避免碰撞
      processedRecords.forEach(msg => {
        if (msg._isOld) {
            existingPositions.push({ x: msg.x, y: msg.y });
        }
      });
      
      // 如果有本地发送的消息（isLocal=true），且不在 newRecords 中，也尝试保留（可选，防止刚发就被刷掉）
      // 这里为了简单，暂不保留本地临时消息，完全以服务端为准，实现“刷新”效果

      // 第二轮：为新消息生成位置，并构建最终列表
      return processedRecords.map(msg => {
        if (msg._isOld) {
            const { _isOld, ...rest } = msg;
            return rest;
        }
        // 为新消息生成位置
        const position = getSafeRandomPosition(existingPositions);
        existingPositions.push(position);
        return { ...msg, ...position, isNew: true };
      });
    });
  };

  // 加载房间详情
  const fetchRoomDetail = async (isPolling = false) => {
    if (!roomId) return;
    
    try {
      if (!isPolling) setLoading(true);
      const data = await getRoomDetail(roomId);
      setRoomInfo(data);
      
      // 取最近的 10 条记录
      const allRecords = data.chatRecords || [];
      const recentRecords = allRecords.slice(-10);
      
      // 使用增量更新逻辑
      updateMessages(recentRecords);
      
      // 计算剩余时间
      if (data.expireTime) {
        const expireDate = new Date(data.expireTime);
        const now = new Date();
        const diffSeconds = Math.max(0, Math.floor((expireDate - now) / 1000));
        // 只有偏差较大时才更新倒计时，避免轮询导致的倒计时跳动
        setTimeLeft(prev => {
            if (Math.abs(prev - diffSeconds) > 2) return diffSeconds;
            return prev;
        });
      }
    } catch (error) {
      console.error('获取房间详情失败:', error);
    } finally {
      if (!isPolling) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomDetail();
    
    // 开启轮询，每 3 秒刷新一次
    const pollTimer = setInterval(() => {
        fetchRoomDetail(true);
    }, 3000);
    
    return () => clearInterval(pollTimer);
  }, [roomId]);

  // 倒计时效果
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 格式化时间显示
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} 分 ${secs.toString().padStart(2, '0')} 秒`;
  };

  // 发送消息
  const sendMessage = async () => {
    if (!inputText.trim() || !roomId) return;
    
    const messageContent = inputText.trim();
    setInputText(""); // 先清空输入框
    
    // 乐观更新：先在本地添加一条临时消息
    const tempId = Date.now();
    setMessages(prev => {
      const existingPositions = prev.map(m => ({ x: m.x, y: m.y }));
      const { x, y, rotate, scale } = getSafeRandomPosition(existingPositions);
      
      const newMessage = {
          id: tempId,
          text: messageContent,
          user: "我",
          isMe: true,
          x, y, rotate, scale,
          isNew: true,
          isLocal: true // 标记为本地消息
      };
      
      // 保持总数不超过 11 条 (10条服务端 + 1条本地)
      const newMessages = [...prev, newMessage];
      if (newMessages.length > 11) {
          return newMessages.slice(newMessages.length - 11);
      }
      return newMessages;
    });
    
    // 调用后端发送接口
    try {
      await sendChatMessage(roomId, messageContent);
      // 发送成功后立即刷新列表，获取最新消息
      fetchRoomDetail(true);
    } catch (error) {
      console.error('发送消息失败:', error);
      // 可以选择移除本地临时消息，或者显示错误提示
      alert('发送失败: ' + error.message);
    }
  };

  // 计算透明度
  const getOpacity = (y) => {
    const opacity = Math.max(0.3, Math.min(1, (y - 20) / 30));
    return opacity;
  };

  return (
    // 填满父容器 app-page，不自定义尺寸
    <div className="w-full h-full text-white overflow-hidden flex flex-col relative">
      {/* 头部 */}
      <div className="absolute top-0 left-0 right-0 z-40 pt-12 pb-4">
        <div className="flex items-center justify-between px-6 mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 glass-morphism rounded-full flex items-center justify-center hover:bg-humor-primary/20 transition-all duration-300 group"
          >
            <i className="fas fa-chevron-left text-humor-accent text-lg"></i>
          </button>

          {/* 倒计时 */}
          <div className="flex items-center glass-morphism rounded-2xl px-4 py-2 border border-humor-primary/30 z-30 relative">
            <div className="w-12 h-3 bg-gradient-to-r from-humor-primary to-humor-secondary rounded-full mr-3 relative overflow-hidden">
              <div className="absolute left-0 top-0 h-full bg-neon-green rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
            <h1 className="text-lg font-bold text-humor-accent font-mono">
              剩余 {formatTime(timeLeft)}
            </h1>
          </div>

          <div className="w-10"></div>
        </div>

        <div className="text-center">
          <div className="inline-block dark-card rounded-2xl px-4 py-2 border border-humor-secondary/30">
            <p className="text-humor-muted text-sm font-mono">
              {roomInfo?.topic ? `🚬 ${roomInfo.topic}` : '💀 这根烟抽完就散场了'}
            </p>
          </div>
        </div>
      </div>

      {/* Loading 状态 */}
      {loading && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50">
          <div className="text-4xl animate-pulse">🔥</div>
        </div>
      )}

      {/* 聊天消息区域 */}
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
        {messages.map((message) => {
            const opacity = getOpacity(message.y);
            return (
                <div
                    key={message.id}
                    className={`absolute flex flex-col items-center ${message.isNew ? 'animate-flyUp' : 'transition-all duration-1000'}`}
                    style={{
                        left: `${message.x}%`,
                        top: `${message.y}%`,
                        transform: `rotate(${message.rotate}deg) scale(${message.scale})`,
                        opacity: opacity, 
                        zIndex: Math.floor(message.y)
                    }}
                >
                    <div
                        className={`px-3 py-2 rounded-2xl relative pointer-events-auto backdrop-blur-md shadow-xl max-w-[150px] break-words
                            ${message.isMe
                                ? 'bg-humor-primary/30 border border-humor-primary/50 text-white'
                                : 'bg-dark-800/60 border border-gray-700/50 text-gray-200'
                            }
                        `}
                    >
                        <p className="text-xs font-medium leading-tight text-shadow-sm">{message.text}</p>
                    </div>
                </div>
            );
        })}
      </div>

      {/* 火堆场景 */}
      <div className="absolute bottom-[140px] left-1/2 transform -translate-x-1/2 w-full h-64 z-10 pointer-events-none">
        
        {/* 火堆 */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
          <div className="relative">
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="text-8xl animate-flame relative z-10 drop-shadow-[0_0_15px_rgba(255,165,0,0.8)]">🔥</div>
            
            <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 z-20">
              <div className="w-24 h-5 bg-gradient-to-r from-amber-900 to-amber-800 rounded-full rotate-3 shadow-lg"></div>
              <div className="w-20 h-4 bg-gradient-to-r from-amber-800 to-amber-700 rounded-full -mt-2 -rotate-3 ml-2 shadow-lg"></div>
              <div className="w-16 h-3 bg-gradient-to-r from-amber-700 to-amber-600 rounded-full -mt-2 ml-4 shadow-lg"></div>
            </div>
          </div>
        </div>

        {/* 围坐的人影 */}
        {[...Array(6)].map((_, i) => {
          const angle = (i * 60) - 90; 
          const radius = 130; 
          const x = Math.cos((angle * Math.PI) / 180) * radius;
          const y = Math.sin((angle * Math.PI) / 180) * radius * 0.5; 
          
          // 设定索引为 1 的人影是酒保（右下方位）
          const isBartender = i === 1;
          
          return (
            <div
              key={i}
              className="absolute w-14 h-20 opacity-80 transition-all duration-1000 ease-in-out"
              style={{
                left: `calc(50% + ${x}px - 28px)`,
                bottom: `calc(20px - ${y}px)`,
                zIndex: y > 0 ? 5 : 30 
              }}
            >
              <div className="w-full h-full relative group">
                 {/* 悬浮/呼吸光晕 */}
                 <div className={`absolute inset-0 blur-xl rounded-full transition-opacity ${
                   isBartender 
                     ? 'bg-yellow-600/20 opacity-40 group-hover:opacity-100 animate-pulse' // 老蕉：黄色呼吸光
                     : 'bg-humor-primary/10 opacity-0 group-hover:opacity-100' // 普通人
                 }`}></div>
                
                {/* 身体/上衣 */}
                <div className={`w-8 h-9 rounded-xl mx-auto mb-[-4px] relative z-10 shadow-lg border-t border-white/10 ${
                  isBartender
                    ? 'bg-gradient-to-br from-yellow-900 to-black' // 老蕉：深黄色/棕色马甲
                    : 'bg-gradient-to-br from-gray-600 to-gray-800'
                }`}>
                  {/* 老蕉的小领结细节 */}
                  {isBartender && (
                    <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[4px] border-t-yellow-500/50"></div>
                  )}
                </div>

                {/* 头部/下身 */}
                <div className={`w-14 h-12 rounded-t-[20px] rounded-b-lg mx-auto shadow-xl relative z-0 flex justify-center overflow-hidden ${
                  isBartender
                    ? 'bg-gradient-to-b from-yellow-950 via-black to-black' // 老蕉
                    : 'bg-gradient-to-b from-gray-700 via-gray-800 to-black'
                }`}>
                   <div className={`w-4 h-4 rounded-full mt-[-8px] ${isBartender ? 'bg-black' : 'bg-gray-800'}`}></div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50 blur-sm rounded-full transform scale-x-75 animate-pulse"></div>
                
                {/* 老蕉标识文字 (一直显示，微微泛黄) */}
                {isBartender && (
                  <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 whitespace-nowrap z-20">
                     <span className="text-[10px] text-yellow-500/90 font-mono bg-black/60 px-2 py-0.5 rounded-full border border-yellow-900/30 shadow-[0_0_10px_rgba(234,179,8,0.2)] backdrop-blur-sm">
                       老蕉
                     </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* 飘散的火花 */}
        {[...Array(15)].map((_, i) => (
            <div
            key={i}
            className="absolute w-1 h-1 bg-orange-400 rounded-full animate-pulse"
            style={{
                left: `${45 + Math.random() * 20}%`,
                bottom: `${20 + Math.random() * 80}%`,
                animationDelay: `${Math.random() * 2}s`,
                opacity: Math.random()
            }}
            />
        ))}
      </div>

      {/* 底部输入区域 - 安全区域考虑 */}
      <div className="absolute bottom-6 left-0 right-0 z-50 px-4 pb-safe">
        <div className="dark-card border border-humor-primary/30 p-4 rounded-3xl shadow-2xl bg-black/80 backdrop-blur-xl">
          <div className="flex items-center space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                className="w-full glass-morphism border border-humor-primary/40 rounded-full px-4 py-3 text-white placeholder-humor-muted focus:outline-none focus:border-humor-primary focus:shadow-lg focus:shadow-humor-primary/20 transition-all duration-300 font-medium"
                placeholder="💀 说点什么丧气话..."
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="w-2 h-2 bg-humor-secondary rounded-full animate-pulse opacity-60"></div>
              </div>
            </div>

            <button
              onClick={sendMessage}
              className="w-12 h-12 bg-gradient-to-r from-humor-primary to-humor-secondary rounded-full flex items-center justify-center hover:from-humor-secondary hover:to-humor-primary transition-all duration-300 group shadow-lg shadow-humor-primary/30 flex-shrink-0"
            >
              <i className="fas fa-paper-plane text-white text-sm"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
