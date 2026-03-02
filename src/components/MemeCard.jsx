import React, { useState } from 'react';
import { interactMeme, throwIntoFire, getUserId } from '../api';

const MemeCard = ({ 
  id, 
  image, 
  userText = "世人慌慌張張，不過圖碎銀幾兩。", 
  tags, 
  userId, // 发布者ID
  roomId, // 吸烟室ID（null表示未加入）
  roomMemeCount = 0,
  roomExpireTime, // 吸烟室过期时间
  onThrowSuccess, // 扔进火堆成功回调
  onEnterRoom,    // 进入吸烟室回调
  onGoToCreate,   // 跳转到发布入口（浏览者点击"发图聊聊"）
  onClick 
}) => {
  const [animations, setAnimations] = useState([]);
  const [localTags, setLocalTags] = useState(tags);
  const [localRoomId, setLocalRoomId] = useState(roomId);
  const [localRoomCount, setLocalRoomCount] = useState(roomMemeCount);
  const [throwing, setThrowing] = useState(false); // 正在扔火堆

  // 判断当前用户是否是发布者
  const currentUserId = getUserId();
  const isOwner = String(userId) === String(currentUserId); 
  
  // 判断吸烟室是否已过期
  const isRoomExpired = roomExpireTime && new Date(roomExpireTime) < new Date(); 

  const handleTagClick = async (e, tag, index) => {
    e.stopPropagation(); // 阻止冒泡

    if (tag.icon === "👥" || !tag.action) {
      return; 
    }

    let type = "text";
    let defaultMessage = "加 1";

    if (tag.action === "TOAST") {
      defaultMessage = "干杯！🍻";
      type = "cheers";
    } else if (tag.action === "TISSUE") {
      defaultMessage = "给你纸巾 🤧";
      type = "tissue";
    } else {
      return; 
    }

    // 先创建动画（显示默认文案）
    const animationId = Date.now() + index;
    const newAnimation = {
      id: animationId,
      index: index,
      text: defaultMessage,
      type: type,
      loading: true // 标记正在加载
    };
    setAnimations(prev => [...prev, newAnimation]);

    // 本地先更新计数 +1
    setLocalTags(prev => prev.map((t, i) => {
      if (i === index) {
        const currentCount = parseInt(t.text) || 0;
        return { ...t, text: `${currentCount + 1}` };
      }
      return t;
    }));

    // 调用互动接口
    try {
      const response = await interactMeme(id, tag.action);
      if (response) {
        // 后端返回后更新动画文案
        setAnimations(prev => prev.map(anim => 
          anim.id === animationId ? { ...anim, text: response, loading: false } : anim
        ));
      }
    } catch (error) {
      console.error('互动失败:', error);
      setAnimations(prev => prev.map(anim => 
        anim.id === animationId ? { ...anim, text: "操作失败 😢", loading: false } : anim
      ));
    }

    // 2.5秒后移除动画（给更多时间看文案）
    setTimeout(() => {
      setAnimations(prev => prev.filter(anim => anim.id !== animationId));
    }, 2500);
  };

  // 处理吸烟室按钮点击
  const handleSmokingRoomClick = async (e) => {
    e.stopPropagation();
    
    if (isRoomExpired) return; // 过期不可点击

    if (!isOwner) {
      // 浏览者：跳转到发布入口
      onGoToCreate && onGoToCreate();
      return;
    }

    if (localRoomId) {
      // 发布者 + 已加入：进入吸烟室
      if (onEnterRoom) {
        onEnterRoom(localRoomId);
      } else {
        onClick && onClick();
      }
      return;
    }

    // 发布者 + 未加入：扔进火堆
    if (throwing) return;
    
    setThrowing(true);
    
    // 先显示动画
    const animationId = Date.now();
    const newAnimation = {
      id: animationId,
      index: 2, // 吸烟室按钮的位置
      text: "🔥 扔进火堆！",
      type: "fire",
      loading: true
    };
    setAnimations(prev => [...prev, newAnimation]);

    try {
      await throwIntoFire(id);
      // 成功后更新状态
      setLocalRoomId(id); // 假设返回的 roomId 就是梗图 id
      setLocalRoomCount(1);
      setAnimations(prev => prev.map(anim => 
        anim.id === animationId ? { ...anim, text: "已加入火堆！🔥", loading: false } : anim
      ));
      onThrowSuccess && onThrowSuccess();
    } catch (error) {
      console.error('扔火堆失败:', error);
      setAnimations(prev => prev.map(anim => 
        anim.id === animationId ? { ...anim, text: "操作失败 😢", loading: false } : anim
      ));
    } finally {
      setThrowing(false);
      setTimeout(() => {
        setAnimations(prev => prev.filter(anim => anim.id !== animationId));
      }, 2000);
    }
  };

  return (
    <div
      className={`dark-card rounded-3xl overflow-hidden mx-4 mb-6 smooth-transition group ${
        isOwner ? 'cursor-pointer hover:shadow-2xl hover:shadow-humor-primary/20' : ''
      }`}
      onClick={isOwner ? onClick : undefined}
    >
      <div className="aspect-[3/4] relative overflow-hidden">
        <img
          src={image}
          alt="梗图"
          className="w-full h-full object-cover transition-transform duration-300"
        />

        {/* 悬浮遮罩效果 - 仅创建者可见 */}
        {isOwner && (
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        )}

        {/* 底部文字遮罩层 (始终显示) */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
          <p className="font-calligraphy text-2xl text-white/90 text-center leading-relaxed tracking-wider text-calligraphy-glow italic">
            {userText}
          </p>
        </div>

        {/* 故障效果装饰 */}
        <div className="absolute top-2 right-2 w-2 h-2 bg-neon-pink rounded-full animate-pulse opacity-60"></div>
        <div className="absolute bottom-2 left-2 w-1 h-1 bg-neon-green rounded-full animate-pulse opacity-60" style={{animationDelay: '0.3s'}}></div>

      </div>

      <div className="p-4 relative">
        {/* 背景装饰 */}
        <div className="absolute top-0 right-0 w-12 h-12 bg-humor-primary/5 rounded-full blur-lg"></div>

        <div className="flex items-center justify-between relative z-10">
          {localTags.map((tag, index) => {
            const isSmokingRoom = tag.icon === "👥";
            
            // 计算吸烟室按钮显示内容
            const getSmokingRoomContent = () => {
              if (isRoomExpired) {
                // 已过期
                return { icon: "🚫", text: "已散场", style: "expired" };
              }
              if (!isOwner) {
                // 浏览者：显示"发图聊聊"
                return { icon: "📸", text: "发图聊聊", style: "viewer" };
              }
              if (localRoomId) {
                // 发布者 + 已加入：显示"吸烟室 · x人"
                return { icon: "🚬", text: `吸烟室 · ${localRoomCount}人`, style: "joined" };
              }
              // 发布者 + 未加入：显示"扔进火堆"
              return { icon: "🔥", text: "扔进火堆", style: "throw" };
            };
            
            return (
              <div
                key={index}
                className="relative"
              >
                <div
                  className={`
                    flex items-center space-x-2 rounded-full px-3 py-2 transition-all duration-300 group/tag active:scale-95 cursor-pointer
                    ${isSmokingRoom 
                      ? isRoomExpired
                        ? 'bg-gray-800/50 border border-gray-700 cursor-not-allowed grayscale' // 过期样式
                        : 'bg-gradient-to-r from-orange-900/80 to-red-900/80 border border-orange-500/50 smoking-btn-glow hover:from-orange-800/80 hover:to-red-800/80' 
                      : 'bg-dark-700/80 hover:bg-humor-primary/20 border border-humor-primary/20 hover:border-humor-primary/40'
                    }
                  `}
                  onClick={(e) => isSmokingRoom ? handleSmokingRoomClick(e) : handleTagClick(e, tag, index)}
                >
                  {isSmokingRoom ? (
                    (() => {
                      const content = getSmokingRoomContent();
                      return (
                        <>
                          <div className="relative">
                            <span className="text-lg relative z-10">{content.icon}</span>
                            {/* 烟雾装饰 - 仅已加入且未过期时显示 */}
                            {content.style === 'joined' && !isRoomExpired && (
                              <span className="absolute -top-3 left-1 text-sm opacity-60 animate-smoke pointer-events-none">💨</span>
                            )}
                            {/* 火焰装饰 - 扔火堆时显示 */}
                            {content.style === 'throw' && !isRoomExpired && (
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs opacity-70 animate-pulse pointer-events-none">✨</span>
                            )}
                          </div>
                          <span className={`text-sm font-bold ${isRoomExpired ? 'text-gray-500' : 'text-orange-100'}`}>
                            {content.text}
                          </span>
                        </>
                      );
                    })()
                  ) : (
                    <>
                      <span className="text-lg">{tag.icon}</span>
                      <span className="text-white text-sm font-medium">
                        {tag.action === 'TOAST' ? '敬一杯' : tag.action === 'TISSUE' ? '递个纸' : ''} {tag.text}
                      </span>
                    </>
                  )}
                </div>
                
                {/* 动画元素容器 */}
                {animations.filter(anim => anim.index === index).map(anim => (
                  <div
                    key={anim.id}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 pointer-events-none z-20 flex flex-col items-center justify-center min-w-[120px]"
                  >
                    {/* 图标动效 */}
                    <div className="flex items-center justify-center mb-1 h-12">
                      {anim.type === 'cheers' && (
                        <div className="flex items-end">
                          <span className="text-4xl animate-clink-left origin-bottom-right" style={{marginRight: '-5px'}}>🍺</span>
                          <span className="text-4xl animate-clink-right origin-bottom-left" style={{marginLeft: '-5px'}}>🍺</span>
                        </div>
                      )}
                      {anim.type === 'tissue' && (
                        <span className="text-4xl animate-hand-over">🧻</span>
                      )}
                      {anim.type === 'fire' && (
                        <div className="flex items-center">
                          <span className="text-4xl animate-bounce">🔥</span>
                        </div>
                      )}
                    </div>

                    {/* 文字动效 */}
                    <div 
                      className="whitespace-nowrap text-neon-yellow font-bold text-sm animate-floatUp"
                      style={{ textShadow: '0 0 5px rgba(0,0,0,0.8)' }}
                    >
                      {anim.text}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MemeCard;
