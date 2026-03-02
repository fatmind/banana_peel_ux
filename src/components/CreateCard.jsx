import React, { useRef, useState } from 'react';
import { publishMeme } from '../api';

const CreateCard = ({ onPublishSuccess }) => {
  const fileInputRef = useRef(null);
  const [content, setContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handlePublishClick = async () => {
    // 简单校验：必须有图
    if (!selectedFile) {
      const uploadBtn = document.getElementById('upload-btn');
      if(uploadBtn) {
        uploadBtn.classList.add('animate-shake');
        setTimeout(() => uploadBtn.classList.remove('animate-shake'), 500);
      }
      return;
    }

    if (!content.trim()) {
      alert('请输入文字描述');
      return;
    }

    setUploading(true);
    
    try {
      // 上传本地图片文件
      const meme = await publishMeme(content, selectedFile);
      
      // 清空表单
      setContent('');
      setSelectedFile(null);
      setPreviewUrl(null);
      
      // 清空文件输入框
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // 回调通知父组件
      if (onPublishSuccess) {
        onPublishSuccess(meme);
      }
    } catch (error) {
      console.error('发布失败:', error);
      alert('发布失败: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dark-card rounded-3xl p-5 mx-4 mb-6 smooth-transition relative overflow-hidden group border border-humor-primary/20">
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
      
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-humor-primary/5 rounded-full blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-humor-secondary/5 rounded-full blur-xl"></div>

      <div className="relative z-10">
        {/* 上部分：文字输入框 */}
        <div className="mb-3 bg-black/20 rounded-2xl p-3 border border-white/5">
          <textarea
            className="w-full bg-transparent text-white placeholder-humor-muted/60 text-base font-medium border-none focus:ring-0 focus:outline-none resize-none leading-relaxed"
            placeholder="生活给你使了个绊子，那就把它变成个乐子 🍌"
            rows="2"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {/* 下部分：左右布局 */}
        <div className="flex items-stretch space-x-3 h-20">
          {/* 左侧：上传按钮 */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*" 
            capture="environment" 
          />
          
          <button
            id="upload-btn"
            onClick={handleUploadClick}
            className={`flex-1 rounded-2xl border transition-all duration-300 relative overflow-hidden group/upload
              ${previewUrl 
                ? 'border-humor-primary/50 bg-black/40' 
                : 'bg-dark-700 hover:bg-humor-primary/10 border-humor-primary/30 hover:border-humor-primary/60'
              }
            `}
          >
            {previewUrl ? (
                <>
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover opacity-60 group-hover/upload:opacity-40 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/upload:opacity-100 transition-opacity">
                      <span className="bg-black/60 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">更换图片</span>
                  </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center h-full">
                    <div className="flex items-center space-x-2 mb-1">
                        <i className="fas fa-camera text-humor-primary text-xl group-hover/upload:scale-110 transition-transform"></i>
                        <span className="text-humor-primary font-bold text-sm">上传惨案现场</span>
                    </div>
                    <span className="text-[10px] text-humor-muted opacity-70 group-hover/upload:opacity-100 transition-opacity">
                        [ 必须有图有真相 ]
                    </span>
                </div>
            )}
          </button>

          {/* 右侧：发布按钮 (大香蕉皮) */}
          <button
            onClick={handlePublishClick}
            disabled={uploading}
            className={`w-20 bg-gradient-to-br from-yellow-900/40 to-yellow-600/20 rounded-2xl flex items-center justify-center border border-yellow-500/30 relative overflow-hidden group/pub hover:border-yellow-500/60 transition-all duration-300 active:scale-95 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
             {/* 背景光效 */}
             <div className="absolute inset-0 bg-yellow-500/10 blur-md opacity-0 group-hover/pub:opacity-100 transition-opacity"></div>
             
             {uploading ? (
               <div className="text-2xl animate-spin">🍌</div>
             ) : (
               <>
                 {/* 大香蕉皮图片 */}
                 <img
                   src="https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=150&h=150&fit=crop&crop=center"
                   alt="发布"
                   className="w-16 h-16 object-contain transform group-hover/pub:scale-110 group-hover/pub:rotate-6 transition-all duration-300 drop-shadow-xl"
                 />
                 
                 {/* 发布角标 */}
                 <div className="absolute bottom-1.5 right-1.5 w-5 h-5 bg-humor-accent rounded-full flex items-center justify-center shadow-lg transform group-hover/pub:translate-x-0.5 group-hover/pub:-translate-y-0.5 transition-transform">
                     <i className="fas fa-arrow-up text-[10px] text-black font-bold"></i>
                 </div>
               </>
             )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCard;
