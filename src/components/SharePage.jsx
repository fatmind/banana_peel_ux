import React, { useState, useEffect } from 'react';
import { throwIntoFire } from '../api';

const SharePage = ({ meme, onBack, onGoToChat }) => {
  const [showAnimation, setShowAnimation] = useState(false);
  const [throwing, setThrowing] = useState(false);

  // 下载梗图（通过blob确保自动下载）
  const handleShare = async () => {
    if (!meme?.memeImgUrl) {
      alert('图片加载中，请稍后重试');
      return;
    }

    try {
      // 临时显示提示
      const btn = document.getElementById('share-btn-text');
      const originalText = btn ? btn.innerText : '';
      if (btn) btn.innerText = '正在下载...';

      // 通过fetch获取图片blob，确保自动下载而不是打开新标签
      const response = await fetch(meme.memeImgUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      // 创建下载链接
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `banana-meme-${Date.now()}.png`;
      
      // 触发下载
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // 释放blob URL
      URL.revokeObjectURL(blobUrl);
      
      if (btn) {
        btn.innerText = '下载成功 ✓';
        setTimeout(() => {
          btn.innerText = originalText;
        }, 1500);
      }
    } catch (error) {
      console.error('下载失败:', error);
      alert('下载图片失败，请稍后重试');
      const btn = document.getElementById('share-btn-text');
      if (btn) btn.innerText = '分享痛苦，快乐加倍';
    }
  };

  useEffect(() => {
    // 页面加载后显示动画效果
    setTimeout(() => setShowAnimation(true), 500);
  }, []);

  // 扔进火堆
  const handleThrowIntoFire = async () => {
    if (!meme?.id) return;
    
    setThrowing(true);
    try {
      await throwIntoFire(meme.id);
      onGoToChat();
    } catch (error) {
      console.error('扔进火堆失败:', error);
      alert('操作失败: ' + error.message);
    } finally {
      setThrowing(false);
    }
  };

  return (
    <div className="w-full h-full dark-humor-bg text-white relative flex flex-col overflow-y-auto">
      {/* 增强的背景效果 */}
      <div className="absolute inset-0 pointer-events-none h-full min-h-screen">
        {/* 故障风格粒子 */}
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full animate-twinkle ${
              i % 4 === 0 ? 'w-1 h-1 bg-humor-primary' :
              i % 4 === 1 ? 'w-0.5 h-0.5 bg-humor-secondary' :
              i % 4 === 2 ? 'w-2 h-2 bg-neon-green opacity-30' :
              'w-1.5 h-1.5 bg-neon-pink opacity-40'
            }`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`
            }}
          />
        ))}

        {/* 动态背景渐变 */}
        <div className="absolute inset-0 bg-gradient-to-br from-humor-primary/5 via-transparent to-humor-secondary/5 animate-pulse"></div>

        {/* 装饰性光效 */}
        <div className="absolute top-1/4 left-1/4 w-40 h-40 bg-humor-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-humor-secondary/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* 状态栏 */}
      <div className="relative z-10 shrink-0">
        <div className="status-bar flex justify-between items-center px-6 py-2 text-white text-sm font-medium">
          <div className="flex items-center">
            <span>{new Date().getHours()}:{new Date().getMinutes().toString().padStart(2, '0')}</span>
          </div>

          <div className="flex items-center space-x-1">
            <div className="flex space-x-1">
              <div className="w-1 h-3 bg-white rounded-full"></div>
              <div className="w-1 h-3 bg-white rounded-full"></div>
              <div className="w-1 h-3 bg-white rounded-full"></div>
              <div className="w-1 h-3 bg-white rounded-full"></div>
            </div>
            <i className="fas fa-wifi text-white ml-2"></i>
            <div className="w-6 h-3 bg-white rounded-md ml-2 relative">
              <div className="w-1 h-1 bg-black absolute right-0 top-1/2 transform -translate-y-1/2"></div>
            </div>
          </div>
        </div>
      </div>

      {/* 返回按钮 - 黑色幽默风格 */}
      <div className="relative z-10 pt-2 px-6 shrink-0">
        <button
          onClick={onBack}
          className="w-10 h-10 glass-morphism rounded-full flex items-center justify-center hover:bg-humor-primary/20 transition-all duration-300 group"
        >
          <i className="fas fa-chevron-left text-humor-accent text-lg"></i>
        </button>
      </div>

      {/* 主要内容区域 - 黑色幽默风格 */}
      <div className="relative z-10 flex-1 px-6 pt-8 pb-8">
        {/* 装饰性边框卡片 - 增强版 */}
        <div className={`relative transform transition-all duration-1000 ${showAnimation ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
          {/* 故障风格装饰边框 */}
          <div className="relative dark-card rounded-3xl p-1 border-2 border-humor-primary/60 hover:border-humor-primary transition-all duration-500 group">
            {/* 装饰花纹 - 黑色幽默版 */}
            <div className="absolute -top-4 -left-4 w-8 h-8 border-l-2 border-t-2 border-humor-primary rounded-tl-lg animate-pulse"></div>
            <div className="absolute -top-4 -right-4 w-8 h-8 border-r-2 border-t-2 border-humor-secondary rounded-tr-lg animate-pulse" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute -bottom-4 -left-4 w-8 h-8 border-l-2 border-b-2 border-humor-secondary rounded-bl-lg animate-pulse" style={{animationDelay: '1s'}}></div>
            <div className="absolute -bottom-4 -right-4 w-8 h-8 border-r-2 border-b-2 border-humor-primary rounded-br-lg animate-pulse" style={{animationDelay: '1.5s'}}></div>

            {/* 内容卡片 */}
            <div className="glass-morphism rounded-3xl p-6 border border-humor-primary/30 relative overflow-hidden">
              {/* 背景装饰 */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-humor-primary/5 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-16 h-16 bg-humor-secondary/5 rounded-full blur-lg"></div>

              {/* 梗图展示区域 - 增强版 */}
              <div className="relative mb-6 group">
                <img
                  src={meme?.memeImgUrl || "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center"}
                  alt="梗图"
                  className="w-full aspect-square object-cover rounded-2xl border-2 border-humor-accent/30 group-hover:border-humor-accent transition-all duration-300"
                />

                {/* 故障效果遮罩 */}
                <div className="absolute inset-0 bg-humor-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>

                {/* 表情反应 - 增强版 */}
                <div className="absolute top-4 right-4 flex space-x-2">
                  <span className="text-4xl animate-bounce filter drop-shadow-lg" style={{ animationDelay: '0.2s' }}>😭</span>
                  <span className="text-4xl animate-bounce filter drop-shadow-lg" style={{ animationDelay: '0.4s' }}>💀</span>
                </div>

                {/* 对话气泡 - 显示用户输入的文字 */}
                {meme?.inputText && (
                  <div className="absolute bottom-4 left-4 dark-card rounded-2xl px-4 py-3 max-w-52 border border-humor-accent/40">
                    <p className="text-humor-accent text-sm font-bold font-mono line-clamp-2">{meme.inputText}</p>
                  </div>
                )}

                {/* 装饰粒子 */}
                <div className="absolute top-2 left-2 w-2 h-2 bg-neon-pink rounded-full animate-pulse opacity-60"></div>
                <div className="absolute bottom-2 right-2 w-1 h-1 bg-neon-green rounded-full animate-pulse opacity-60" style={{animationDelay: '0.3s'}}></div>
              </div>

              {/* 文字内容 - 显示生成的一句话 */}
              <div className="text-center mb-6 relative">
                <h1 className="text-2xl font-bold mb-4 leading-relaxed text-humor-accent">
                  {meme?.oneSentence || "生活给你使了个绊子，那就把它变成个乐子"}
                </h1>

                {/* 印章效果 - 增强版 */}
                <div className="inline-block bg-gradient-to-r from-humor-primary to-humor-secondary text-white px-4 py-2 rounded-lg border-2 border-humor-accent transform rotate-12 text-sm font-bold shadow-lg">
                  💀 香蕉皮认证
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 火堆聊天引导 - 黑色幽默版 */}
        <div className={`mt-8 transform transition-all duration-1000 delay-500 ${showAnimation ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <button
            onClick={handleThrowIntoFire}
            disabled={throwing || meme?.isShared}
            className={`w-full dark-card rounded-2xl p-6 flex items-center justify-between border border-humor-primary/50 hover:border-humor-primary transition-all duration-300 group relative overflow-hidden ${(throwing || meme?.isShared) ? 'opacity-60' : ''}`}
          >
            {/* 背景装饰 */}
            <div className="absolute inset-0 bg-gradient-to-r from-humor-primary/10 to-humor-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            <div className="flex items-center relative z-10">
              {/* 增强的火堆图标区域 */}
              <div className="relative mr-5">
                <span className={`text-4xl ${throwing ? 'animate-spin' : 'animate-pulse'}`}>🔥</span>
                {/* 装饰性火花 */}
                <div className="absolute -top-1 -right-1 text-xs animate-bounce" style={{animationDelay: '0.5s'}}>✨</div>
                <div className="absolute -bottom-1 -left-1 text-xs animate-bounce" style={{animationDelay: '1s'}}>💥</div>
              </div>
              <div className="text-left">
                <p className="text-humor-accent font-bold text-xl font-mono mb-1">
                  {meme?.isShared ? '已扔进火堆' : (throwing ? '正在扔...' : '扔进火堆，找难兄难妹')}
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-humor-muted text-sm">
                    {meme?.roomTopic ? `🚬 ${meme.roomTopic}` : '💀 找到同病相怜的人'}
                  </p>
                  {/* 活跃度图表 */}
                  <div className="flex items-center space-x-1">
                    <div className="w-1 h-3 bg-humor-primary rounded-full animate-pulse"></div>
                    <div className="w-1 h-4 bg-humor-secondary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-1 h-2 bg-humor-primary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                    <div className="w-1 h-5 bg-humor-secondary rounded-full animate-pulse" style={{animationDelay: '0.6s'}}></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative z-10 flex items-center">
              <i className="fas fa-chevron-right text-humor-primary text-xl"></i>
            </div>
          </button>
        </div>

        {/* 情感标签 - 黑色幽默版 */}
        <div className={`mt-6 text-center transform transition-all duration-1000 delay-700 ${showAnimation ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <div className="inline-block dark-card rounded-2xl px-6 py-3 border border-humor-primary/40 hover:border-humor-primary transition-all duration-300 group relative overflow-hidden">
            {/* 背景装饰效果 */}
            <div className="absolute inset-0 bg-gradient-to-r from-humor-primary/5 to-humor-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <p className="text-humor-accent text-sm font-mono relative z-10 font-medium">
              独自emo / 不如拉人下水 / 痛苦共享
            </p>
            {/* 装饰小点 */}
            <div className="absolute top-1 right-1 w-1 h-1 bg-humor-primary rounded-full animate-pulse opacity-60"></div>
          </div>
        </div>
      </div>

      {/* 底部分享按钮 - 黑色幽默版 - 流式布局 */}
      <div className="relative z-10 p-6 mt-auto dark-card border-t border-humor-primary/30 backdrop-blur-xl bg-[#0a0a0a]/90 shrink-0">
        <button 
          onClick={handleShare}
          className="w-full bg-gradient-to-r from-humor-primary to-humor-secondary text-white font-bold py-4 rounded-2xl flex items-center justify-center space-x-3 hover:from-humor-secondary hover:to-humor-primary transition-all duration-300 group shadow-lg shadow-humor-primary/30 active:scale-95"
        >
          <span className="text-2xl">💀</span>
          <span id="share-btn-text" className="text-lg font-mono">分享痛苦，快乐加倍</span>
        </button>

        {/* 底部装饰 */}
        <div className="mt-3 flex justify-center">
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-humor-primary/50 to-transparent"></div>
        </div>
      </div>
    </div>
  );
};

export default SharePage;
