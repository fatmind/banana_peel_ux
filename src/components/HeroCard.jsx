import React from 'react';

const HeroCard = () => {
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 mx-4 mb-6 text-center">
      {/* 背景渐变 */}
      <div className="absolute inset-0 humor-gradient opacity-90"></div>

      {/* 故障效果装饰 */}
      <div className="absolute top-2 right-2 w-4 h-4 bg-neon-pink rounded-full animate-pulse"></div>
      <div className="absolute bottom-2 left-2 w-2 h-2 bg-neon-green rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>

      {/* 内容 */}
      <div className="relative z-10">
        <h1 className="text-2xl font-bold text-black mb-4">
          踩到香蕉皮了？
          <span className="inline-block ml-2">💀</span>
        </h1>
        <p className="text-black text-sm opacity-80 font-medium">
          一句话 + 图片 → 搞笑梗图 → 和路人一起匿名吐槽
        </p>

        {/* 装饰性文字 */}
        <div className="mt-3 text-xs text-black/60 font-mono">
          [ 生活已经够苦了，不如一起笑哭 ]
        </div>
      </div>

      {/* 边框光效 */}
      <div className="absolute inset-0 rounded-3xl border-2 border-transparent bg-gradient-to-r from-humor-primary via-humor-secondary to-humor-accent p-[2px]">
        <div className="rounded-3xl bg-transparent h-full w-full"></div>
      </div>
    </div>
  );
};

export default HeroCard;
