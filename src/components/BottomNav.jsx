import React from 'react';

const BottomNav = ({ currentPage = 'home', onPageChange }) => {
  const handlePageChange = (page) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  return (
    <div className="mobile-bottom-nav flex items-center justify-around py-3 px-6 border-t border-humor-primary/30 backdrop-blur-xl bg-[#0a0a0a]/90">
      <button
        className="flex flex-col items-center space-y-1 cursor-pointer transition-all duration-300 group"
        onClick={() => handlePageChange('home')}
      >
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300 ${
          currentPage === 'home'
            ? 'bg-humor-primary/20 border-2 border-humor-primary shadow-lg shadow-humor-primary/30'
            : 'glass-morphism border border-humor-muted/30 hover:border-humor-primary/50'
        }`}>
          <span className="text-xl">🍌</span>
        </div>
        <span className={`text-[10px] font-bold font-mono transition-all duration-300 ${
          currentPage === 'home' ? 'text-humor-primary' : 'text-humor-muted group-hover:text-humor-accent'
        }`}>
          首页
        </span>
      </button>

      <button
        className="flex flex-col items-center space-y-1 cursor-pointer transition-all duration-300 group"
        onClick={() => handlePageChange('smoking-room')}
      >
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300 ${
          currentPage === 'smoking-room'
            ? 'bg-humor-secondary/20 border-2 border-humor-secondary shadow-lg shadow-humor-secondary/30'
            : 'glass-morphism border border-humor-muted/30 hover:border-humor-secondary/50'
        }`}>
          <span className="text-xl">🚬</span>
        </div>
        <span className={`text-[10px] font-bold font-mono transition-all duration-300 ${
          currentPage === 'smoking-room' ? 'text-humor-secondary' : 'text-humor-muted group-hover:text-humor-accent'
        }`}>
          吸烟室
        </span>
      </button>

      {/* 底部装饰线 */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-humor-primary via-humor-secondary to-humor-primary rounded-t-full opacity-60"></div>
    </div>
  );
};

export default BottomNav;
