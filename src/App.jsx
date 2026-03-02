import React, { useState, useEffect, useRef } from 'react';
import StatusBar from './components/StatusBar';
import HeroCard from './components/HeroCard';
import CreateCard from './components/CreateCard';
import MemeCard from './components/MemeCard';
import BottomNav from './components/BottomNav';
import SmokingRoom from './components/SmokingRoom';
import ChatRoom from './components/ChatRoom';
import SharePage from './components/SharePage';
import LoginPage from './components/LoginPage';
import SplashScreen from './components/SplashScreen'; // 引入启动页
import { getMemeList, getUserId, getUserInfo } from './api';
import './styles/index.css';

const App = () => {
  const [showSplash, setShowSplash] = useState(true); // 控制启动页显示
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [currentRoomId, setCurrentRoomId] = useState(null);
  const [showSharePage, setShowSharePage] = useState(false);
  const [memeList, setMemeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false); // 正在加载更多
  const [hasMore, setHasMore] = useState(true); // 是否还有更多数据
  const [publishedMeme, setPublishedMeme] = useState(null); // 新发布的梗图
  const loadingMoreRef = useRef(false); // 用于在事件处理器中获取最新的 loadingMore 状态
  const contentRef = useRef(null); // 滚动容器引用

  // 检查登录状态
  useEffect(() => {
    const userId = getUserId();
    if (userId && userId !== '1') { // 1 是默认值，认为未登录
      setIsLoggedIn(true);
      // 获取用户信息
      getUserInfo().then(info => {
        setUserInfo(info);
      }).catch(err => {
        console.error('获取用户信息失败:', err);
      });
    }
  }, []);

  // 监听401未登录事件
  useEffect(() => {
    const handleUnauthorized = () => {
      setIsLoggedIn(false);
      setUserInfo(null);
      setCurrentPage('login');
      setShowSharePage(false);
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, []);

  // 切换回首页时，重置 hasMore，确保用户可以再次触发加载
  useEffect(() => {
    if (currentPage === 'home') {
      setHasMore(true);
    }
  }, [currentPage]);

  // 登录成功回调
  const handleLoginSuccess = (userId) => {
    setIsLoggedIn(true);
    getUserInfo().then(info => {
      setUserInfo(info);
    }).catch(err => {
      console.error('获取用户信息失败:', err);
    });
  };

  // 加载梗图列表（初始加载）
  const fetchMemeList = async () => {
    try {
      setLoading(true);
      setHasMore(true); // 重置 hasMore
      const data = await getMemeList();
      setMemeList(data || []);
    } catch (error) {
      console.error('获取梗图列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 加载更多梗图（增量更新）
  const loadMoreMemes = async () => {
    if (loadingMoreRef.current || loading || !hasMore) return; // 防止重复加载

    try {
      setLoadingMore(true);
      loadingMoreRef.current = true;
      const data = await getMemeList();

      if (data && data.length > 0) {
        // 增量更新：将新数据和旧数据合并，按ID去重
        setMemeList(prevList => {
          const existingIds = new Set(prevList.map(m => m.id));
          const newMemes = data.filter(m => !existingIds.has(m.id));

          // 如果没有新数据，说明没有更多了
          if (newMemes.length === 0) {
            setHasMore(false);
            return prevList;
          }

          // 新梗图添加到列表前面（最新的在上面）
          return [...newMemes, ...prevList];
        });
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('加载更多失败:', error);
    } finally {
      // 延迟重置加载状态，避免快速重复触发
      setTimeout(() => {
        setLoadingMore(false);
        loadingMoreRef.current = false;
      }, 500);
    }
  };

  // 监听滚动事件
  useEffect(() => {
    if (currentPage !== 'home') return;

    const element = contentRef.current;
    if (!element) return;

    const handleScroll = (e) => {
      // 如果正在加载，直接返回
      if (loadingMoreRef.current || !hasMore) return;

      const element = e.target;
      const scrollHeight = element.scrollHeight;
      const scrollTop = element.scrollTop;
      const clientHeight = element.clientHeight;

      // 距离底部 50px 时触发加载
      if (scrollHeight - scrollTop - clientHeight < 50) {
        loadMoreMemes();
      }
    };

    // 添加防抖处理
    let scrollTimer = null;
    const debouncedScroll = (e) => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => handleScroll(e), 100);
    };

    element.addEventListener('scroll', debouncedScroll);
    return () => {
      element.removeEventListener('scroll', debouncedScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [currentPage, hasMore]);

  useEffect(() => {
    fetchMemeList();
  }, []);

  // 发布成功后的回调
  const handlePublishSuccess = (meme) => {
    setPublishedMeme(meme);
    setShowSharePage(true);
  };

  // 将接口数据转换为 MemeCard 需要的格式
  const formatMemeForCard = (meme) => ({
    id: meme.id,
    image: meme.memeImgUrl,
    userText: meme.oneSentence,
    userId: meme.userId, // 发布者ID
    roomId: meme.roomId, // 吸烟室ID（null表示未加入）
    roomMemeCount: meme.roomMemeCount || 0,
    roomExpireTime: meme.roomExpireTime, // 吸烟室过期时间
    tags: [
      { icon: "🥃", text: `${meme.toastCount || 0}`, action: "TOAST" },
      { icon: "🧻", text: `${meme.tissueCount || 0}`, action: "TISSUE" },
      { icon: "👥", text: `${meme.roomMemeCount || 0}人` }
    ]
  });

  // 进入吸烟室
  const handleEnterRoom = (roomId) => {
    setCurrentRoomId(roomId);
    setCurrentPage('chat-room');
  };

  // 渲染普通页面内容（不包含全屏覆盖页面）
  const renderPageContent = () => {
    // Login Page
    if (currentPage === 'login') {
      return (
        <LoginPage 
          onLoginSuccess={(userId) => {
            handleLoginSuccess(userId);
            setCurrentPage('home');
          }} 
        />
      );
    }

    // Share Page
    if (showSharePage) {
      return (
        <SharePage 
          meme={publishedMeme}
          onBack={() => {
            setShowSharePage(false);
            fetchMemeList(); 
          }}
          onGoToChat={() => {
            setShowSharePage(false);
            setCurrentPage('smoking-room');
          }}
        />
      );
    }

    // Smoking Room (List)
    if (currentPage === 'smoking-room') {
      return (
        <SmokingRoom 
          onEnterRoom={(roomId) => {
            setCurrentRoomId(roomId);
            setCurrentPage('chat-room');
          }}
        />
      );
    }

    // Home (Default)
    return (
      <div className="text-white">
        <div id="home-content" className="pt-4">
          <HeroCard />
          <CreateCard onPublishSuccess={handlePublishSuccess} />

          {loading ? (
            <div className="text-center py-8 text-humor-muted">
              <div className="animate-pulse">💀 加载中...</div>
            </div>
          ) : memeList.length === 0 ? (
            <div className="text-center py-8 text-humor-muted">
              <div>🍌 还没有梗图，来发布第一个吧</div>
            </div>
          ) : (
            <>
              {memeList.map((meme) => {
              const cardData = formatMemeForCard(meme);
              return (
                  <MemeCard
                    key={meme.id}
                    id={cardData.id}
                    image={cardData.image}
                    userText={cardData.userText}
                    tags={cardData.tags}
                    userId={cardData.userId}
                    roomId={cardData.roomId}
                    roomMemeCount={cardData.roomMemeCount}
                    roomExpireTime={cardData.roomExpireTime}
                    onThrowSuccess={() => fetchMemeList()}
                    onEnterRoom={handleEnterRoom}
                    onGoToCreate={() => {
                      // 滚动到顶部
                      if (contentRef.current) {
                        contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    onClick={() => {
                      setPublishedMeme(meme);
                      setShowSharePage(true);
                    }}
                  />
              );
            })}
            
            {/* 加载更多提示 */}
            {loadingMore && (
              <div className="text-center py-6 text-humor-muted">
                <div className="animate-pulse text-sm">🔄 加载更多...</div>
              </div>
            )}
            
            {!hasMore && memeList.length > 0 && (
              <div className="text-center py-6 text-humor-muted text-xs opacity-50">
                - 到底了，没有更多梗图了 -
              </div>
            )}
          </>
          )}
        </div>
      </div>
    );
  };

  // 是否显示全屏覆盖页面
  const isFullscreenPage = currentPage === 'chat-room';

  return (
    <div id="app-mobile-root" className="app-shell">
      {/* ===== 启动页 ===== */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* ===== 全局背景 - 只在这里定义一次 ===== */}
      <div className="app-background">
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full animate-twinkle ${
              i % 3 === 0 ? 'w-1 h-1 bg-humor-primary' :
              i % 3 === 1 ? 'w-0.5 h-0.5 bg-humor-secondary' :
              'w-2 h-2 bg-neon-green opacity-20'
            }`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`
            }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-humor-primary/3 via-transparent to-humor-secondary/3 animate-pulse"></div>
      </div>

      {/* ===== 全屏页面 (ChatRoom) ===== */}
      {isFullscreenPage && (
        <div className="app-page">
          <ChatRoom 
            roomId={currentRoomId} 
            onBack={() => {
              setCurrentPage('smoking-room');
              setCurrentRoomId(null);
            }} 
          />
        </div>
      )}

      {/* ===== 普通页面 (Header + Content + Footer) ===== */}
      {!isFullscreenPage && (
        <>
          {/* Header: StatusBar */}
          {currentPage !== 'login' && !showSharePage && (
            <StatusBar userInfo={userInfo} onLoginClick={() => setCurrentPage('login')} />
          )}

          {/* Content: 滚动区域 */}
          <div className="app-content" ref={contentRef}>
            {renderPageContent()}
          </div>

          {/* Footer: BottomNav */}
          {currentPage !== 'login' && !showSharePage && (
            <BottomNav currentPage={currentPage} onPageChange={setCurrentPage} />
          )}
        </>
      )}
    </div>
  );
};

export default App;
