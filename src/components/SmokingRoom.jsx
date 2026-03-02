import React, { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import { getRoomList, getUserId, getUserInfo } from '../api';

// 倒计时组件
const RoomTimer = ({ expireTime }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!expireTime) return '';
      const diff = new Date(expireTime) - new Date();
      if (diff <= 0) return '已结束';
      
      const totalMinutes = Math.floor(diff / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      return `${totalMinutes.toString().padStart(2, '0')} 分 : ${seconds.toString().padStart(2, '0')} 秒`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [expireTime]);

  return (
    <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 z-20">
      <div className="bg-red-600/90 text-white px-3 py-1 rounded-full border border-red-400/50 shadow-[0_0_10px_rgba(220,38,38,0.5)] animate-pulse">
        <span className="font-mono font-bold text-xs">⏳ {timeLeft}</span>
      </div>
    </div>
  );
};

const SmokingRoom = ({ onEnterRoom }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const currentUserId = parseInt(getUserId() || '0');

  // 获取用户信息
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        if (currentUserId) {
          const info = await getUserInfo();
          setUserInfo(info);
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    };
    fetchUserInfo();
  }, [currentUserId]);

  // 获取吸烟室列表
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        const data = await getRoomList();
        setRooms(data || []);
      } catch (error) {
        console.error('获取吸烟室列表失败:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  // 处理退出登录
  const handleLogout = () => {
    localStorage.removeItem('userId');
    setUserInfo(null);
    window.location.reload();
  };

  // 处理房间数据：分类、去重用户
  const processRooms = () => {
    const joined = [];
    const others = [];

    rooms.forEach(room => {
      const memes = room.memes || [];
      // 判断是否已加入（有我的梗图）
      const isJoined = memes.some(meme => parseInt(meme.userId) === currentUserId);
      
      // 用户去重，随机取1个用于展示
      // 过滤掉没有头像或昵称的数据，按userId去重
      const uniqueUsers = [];
      const userIds = new Set();
      
      memes.forEach(meme => {
        if (!userIds.has(meme.userId)) {
          userIds.add(meme.userId);
          uniqueUsers.push({
            user: meme.userNick || '匿名',
            text: meme.oneSentence || meme.inputText || '...',
            avatar: meme.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&crop=face'
          });
        }
      });

      // 随机取1个展示用户
      const displayMessage = uniqueUsers.length > 0 
        ? uniqueUsers[Math.floor(Math.random() * uniqueUsers.length)] 
        : null;

      const processedRoom = {
        ...room,
        isJoined,
        participants: room.memeCount || 0,
        displayMessage // 只保留一个展示用的消息
      };

      if (isJoined) {
        joined.push(processedRoom);
      } else {
        others.push(processedRoom);
      }
    });

    return { joined, others };
  };

  const { joined: joinedRooms, others: otherRooms } = processRooms();

  const handleEnterRoom = (room) => {
    if (room.isJoined) {
      if (onEnterRoom) {
        onEnterRoom(room.id);
      }
    } else {
      // 未加入的火堆不能进入
    }
  };

  // 登录弹窗
  if (showLogin) {
    return <LoginPage onClose={() => setShowLogin(false)} onLoginSuccess={() => window.location.reload()} />;
  }

  // 加载中状态 - 不设尺寸，继承父容器
  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🔥</div>
          <p className="text-humor-muted font-mono">正在寻找火堆...</p>
        </div>
      </div>
    );
  }

  // 渲染火堆卡片
  const renderRoomCard = (room, canEnter) => {
    // 判断吸烟室是否已过期
    const isExpired = room.expireTime && new Date(room.expireTime) < new Date();
    // 如果过期，强制不可进入
    const isClickable = canEnter && !isExpired;

    return (
    <div key={room.id} className="mb-12 relative">
      {/* 火堆圆圈 - 增强版 */}
      <div className="relative group">
        <div
          className={`w-52 h-52 mx-auto relative transition-all duration-300 group ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed grayscale-[0.8]'}`}
          onClick={() => isClickable && handleEnterRoom(room)}
        >
          {/* 倒计时 - 仅已加入且未过期的显示 */}
          {isClickable && <RoomTimer expireTime={room.expireTime} />}
          
          {/* 过期提示 */}
          {isExpired && (
            <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 z-20">
              <div className="bg-gray-700/90 text-gray-400 px-3 py-1 rounded-full border border-gray-600/50">
                <span className="font-mono font-bold text-xs">已散场</span>
              </div>
            </div>
          )}

          {/* 火堆背景圆圈 - 故障风格 */}
          <div className={`absolute inset-0 rounded-full bg-gradient-to-br from-humor-primary/40 to-humor-secondary/40 border-2 ${isClickable ? 'border-humor-accent/60' : 'border-gray-600'}`}></div>

          {/* 内层光环 */}
          <div className={`absolute inset-2 rounded-full bg-gradient-to-br from-neon-pink/20 to-neon-green/20 ${isClickable ? 'animate-pulse' : ''}`}></div>

          {/* 火焰图标 - 增强动画 */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className={`text-7xl ${isClickable ? '' : 'opacity-30 grayscale'}`}>🔥</div>
          </div>

          {/* 话题标签 - 黑色幽默风格 */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-max max-w-[90%]">
            <div className={`dark-card rounded-full px-4 py-2 border ${isClickable ? 'border-humor-primary/50 group-hover:border-humor-primary' : 'border-gray-600'} transition-all duration-300 truncate`}>
              <span className={`${isClickable ? 'text-humor-accent' : 'text-gray-400'} font-bold font-mono text-sm`}># {room.topic}</span>
            </div>
          </div>

          {/* 用户头像 - 只显示随机取出的那1个 */}
          {room.displayMessage && (
            <div
              className={`absolute w-12 h-12 rounded-full overflow-hidden border-2 ${isClickable ? 'border-humor-accent/60 group-hover:border-humor-primary' : 'border-gray-600'} transition-all duration-300`}
              style={{
                left: 'calc(50% + 50px)', // 固定位置
                top: 'calc(50% - 60px)'
              }}
            >
              <img
                src={room.displayMessage.avatar}
                alt="用户头像"
                className={`w-full h-full object-cover ${isExpired ? 'grayscale' : ''}`}
              />
            </div>
          )}

          {/* 悬浮/点击提示 */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-dark-900/90 text-humor-accent px-4 py-2 rounded-lg border border-humor-accent/30 font-mono text-sm animate-pulse z-30">
              {isExpired ? '🚫 派对已结束' : (canEnter ? '💀 点击加入痛苦分享' : '🚫 扔个梗图才能进')}
            </div>
          </div>
        </div>

        {/* 聊天气泡 - 只显示随机取出的那1个 */}
        {room.displayMessage && (
          <div
            className={`absolute dark-card rounded-2xl px-4 py-3 max-w-40 border ${isClickable ? 'border-humor-primary/30 hover:border-humor-primary/60' : 'border-gray-700 opacity-40'} transition-all duration-300 group z-10`}
            style={{ top: '10%', right: '-10%' }}
          >
            <p className="text-white text-xs leading-relaxed font-medium line-clamp-2">
              {room.displayMessage.text}
            </p>
            {/* 气泡装饰 */}
            {!isExpired && <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-humor-secondary rounded-full animate-pulse opacity-60"></div>}
          </div>
        )}
      </div>

      {/* 参与人数 - 增强样式 */}
      <div className="text-center mt-6">
        <div className={`inline-flex items-center glass-morphism rounded-full px-4 py-2 border ${isClickable ? 'border-humor-muted/30' : 'border-gray-700 bg-gray-900/50'}`}>
          <span className={`${isClickable ? 'text-humor-accent' : 'text-gray-500'} text-sm font-bold mr-2`}>{room.participants}</span>
          <span className="text-humor-muted text-sm font-mono">人正在互相治愈</span>
        </div>
      </div>
    </div>
  );
  };

  return (
    <div className="w-full text-white">
      {/* 头部 - 黑色幽默风格 */}
      <div className="pt-6 pb-4 px-4">
        <div className="ml-14 glass-morphism rounded-2xl px-4 py-2 inline-block">
          <p className="text-humor-muted text-sm font-mono">
            💀 围个火堆，聊聊人生的bug
          </p>
        </div>
      </div>

      {/* 聊天室列表 */}
      <div className="px-4 pb-8">
        
        {/* 1. 我已加入的火堆 */}
        {joinedRooms.length > 0 && (
          <div className="mb-8">
            {joinedRooms.map(room => renderRoomCard(room, true))}
          </div>
        )}

        {/* 分割线 - 仅当有其他火堆时显示 */}
        {otherRooms.length > 0 && (
          <div className="flex items-center justify-center my-10 opacity-70">
            <div className="h-px bg-gradient-to-r from-transparent via-humor-muted to-transparent w-20"></div>
            <span className="mx-4 text-humor-muted text-xs font-mono tracking-widest">其他火堆</span>
            <div className="h-px bg-gradient-to-r from-transparent via-humor-muted to-transparent w-20"></div>
          </div>
        )}

        {/* 2. 其他火堆 (不可进入) */}
        {otherRooms.length > 0 && (
          <div className="mb-8">
            {otherRooms.map(room => renderRoomCard(room, false))}
          </div>
        )}
        
        {/* 如果没有任何火堆 */}
        {joinedRooms.length === 0 && otherRooms.length === 0 && (
             <div className="text-center py-20">
                <p className="text-humor-muted">暂无火堆</p>
             </div>
        )}
        
        {/* 底部用户信息分割线 */}
        <div className="flex items-center justify-center mt-12 mb-6 opacity-40">
           <div className="h-px bg-gradient-to-r from-transparent via-humor-muted to-transparent w-full max-w-[120px]"></div>
           <div className="mx-2 text-[10px] text-humor-muted font-mono">USER</div>
           <div className="h-px bg-gradient-to-r from-transparent via-humor-muted to-transparent w-full max-w-[120px]"></div>
        </div>

        {/* 底部用户信息栏 */}
        <div className="mb-8 flex justify-center">
          {userInfo ? (
            <div className="glass-morphism rounded-full px-2 pl-3 py-2 flex items-center gap-3 border border-humor-primary/30">
              <img 
                src={userInfo.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userInfo.id}`} 
                alt="avatar" 
                className="w-8 h-8 rounded-full border border-humor-accent/50"
              />
              <span className="text-sm font-medium text-humor-accent">{userInfo.nick}</span>
              <button 
                onClick={handleLogout}
                className="ml-2 px-3 py-1 rounded-full bg-dark-800 text-xs text-humor-muted hover:text-white transition-colors border border-humor-muted/20"
              >
                退出
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="glass-morphism rounded-full px-6 py-2 text-sm text-humor-accent border border-humor-primary/50 hover:bg-humor-primary/20 transition-all"
            >
              登录 / 注册
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmokingRoom;
