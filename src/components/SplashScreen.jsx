import React, { useEffect, useState } from 'react';
// import splashImage from '../assets/images/splash.png';
const splashImage = 'https://1d-static.alibaba-inc.com/oneday/source/0b368169-b63e-4e5a-92b3-234f49a63fe1.png'; 

const SplashScreen = ({ onFinish }) => {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // 3秒后开始淡出 (延长展示时间)
    const timer1 = setTimeout(() => {
      setIsFading(true);
    }, 3000);

    // 4秒后完全结束
    const timer2 = setTimeout(() => {
      onFinish();
    }, 4000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onFinish]);

  return (
    <div 
      className={`absolute inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#1a1a1a] via-[#0f0f0f] to-[#050505] transition-opacity duration-1000 ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Slogan - 位于上方 */}
      <div className="absolute top-[18%] z-20 text-center w-full px-6 animate-[slideInUp_1s_ease-out]">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-600 font-calligraphy tracking-widest drop-shadow-[0_2px_10px_rgba(234,179,8,0.3)]">
          把绊子变成乐子
        </h1>
        <div className="w-16 h-1 bg-gradient-to-r from-transparent via-yellow-600 to-transparent mx-auto mt-4 rounded-full opacity-80"></div>
      </div>

      {/* 图片层 */}
      {/* 
         使用 object-cover 保持全屏填充感，但因为是透明底，
         它会完美叠加在我们的深色渐变背景上。
         添加 mix-blend-mode 可能会有更好的融合效果，视图片而定，暂时保持正常。
      */}
      <div className="relative w-full h-full z-10 flex items-center justify-center p-8">
        <img 
          src={splashImage} 
          alt="Splash Screen" 
          className="w-full h-full object-contain drop-shadow-2xl"
          style={{ maxHeight: '70vh', marginTop: '10vh' }}
        />
      </div>

      {/* 底部版权/装饰 */}
      <div className="absolute bottom-12 z-20">
        <div className="text-[#444] text-[10px] font-mono tracking-[0.4em] flex flex-col items-center gap-2">
          <span>BANANA PEEL</span>
          <div className="w-1 h-1 bg-[#333] rounded-full animate-ping"></div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
