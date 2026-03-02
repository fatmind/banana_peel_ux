import React, { useState } from 'react';
import { login } from '../api';

const LoginPage = ({ onLoginSuccess }) => {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!phone.trim()) {
      setError('请输入手机号');
      return;
    }
    if (!code.trim()) {
      setError('请输入验证码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userId = await login(phone, code);
      onLoginSuccess(userId);
    } catch (err) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen dark-humor-bg flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* 背景粒子 */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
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
      </div>

      {/* Logo */}
      <div className="text-center mb-12 relative z-10">
        <div className="text-8xl mb-4 animate-bounce">🍌</div>
        <h1 className="text-3xl font-bold text-humor-accent mb-2">香蕉皮</h1>
        <p className="text-humor-muted text-sm font-mono">生活踩到香蕉皮，不如一起乐一乐</p>
      </div>

      {/* 登录表单 */}
      <div className="w-full max-w-sm relative z-10">
        <div className="dark-card rounded-3xl p-6 border border-humor-primary/30">
          {/* 手机号 */}
          <div className="mb-4">
            <label className="block text-humor-muted text-sm mb-2 font-mono">手机号</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="请输入手机号"
              className="w-full glass-morphism border border-humor-primary/40 rounded-xl px-4 py-3 text-white placeholder-humor-muted/60 focus:outline-none focus:border-humor-primary transition-all"
            />
          </div>

          {/* 验证码 */}
          <div className="mb-6">
            <label className="block text-humor-muted text-sm mb-2 font-mono">验证码</label>
            <div className="flex space-x-3">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="请输入验证码"
                className="flex-1 glass-morphism border border-humor-primary/40 rounded-xl px-4 py-3 text-white placeholder-humor-muted/60 focus:outline-none focus:border-humor-primary transition-all"
              />
              <button className="px-4 py-3 bg-humor-primary/20 border border-humor-primary/50 rounded-xl text-humor-accent text-sm font-mono hover:bg-humor-primary/30 transition-all whitespace-nowrap">
                获取验证码
              </button>
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mb-4 text-center text-red-400 text-sm">
              💀 {error}
            </div>
          )}

          {/* 登录按钮 */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className={`w-full bg-gradient-to-r from-humor-primary to-humor-secondary text-white font-bold py-4 rounded-xl flex items-center justify-center space-x-2 hover:from-humor-secondary hover:to-humor-primary transition-all duration-300 ${loading ? 'opacity-60' : ''}`}
          >
            {loading ? (
              <span className="animate-spin text-xl">🍌</span>
            ) : (
              <>
                <span>🚀</span>
                <span>开始摆烂</span>
              </>
            )}
          </button>

          {/* 提示 */}
          <p className="text-center text-humor-muted/60 text-xs mt-4 font-mono">
            测试账号：任意手机号 + 验证码 123456
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
