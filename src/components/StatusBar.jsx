import React from 'react';

const StatusBar = ({ userInfo, onLoginClick }) => {
  // 获取当前时间
  const now = new Date();
  const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

  return (
    <div className="status-bar flex justify-between items-center px-6 py-2 text-white text-sm font-medium">
      <div className="flex items-center">
        <span>{timeStr}</span>
      </div>

      <div className="flex items-center space-x-1">
        <div className="flex space-x-1">
          <div className="w-1 h-3 bg-white rounded-full"></div>
          <div className="w-1 h-3 bg-white rounded-full"></div>
          <div className="w-1 h-3 bg-white rounded-full"></div>
          <div className="w-1 h-3 bg-white rounded-full"></div>
        </div>
        <i className="fas fa-wifi text-white ml-2"></i>
        <div className="w-6 h-3 bg-white rounded-sm ml-2 relative">
          <div className="w-1 h-1 bg-black absolute right-0 top-1/2 transform -translate-y-1/2"></div>
        </div>
      </div>
    </div>
  );
};

export default StatusBar;
