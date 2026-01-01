
import React, { useState } from 'react';
import { NewsItem } from './types';
import { 
  FileText, Download, Calendar, ExternalLink, 
  Maximize2, ZoomIn, ZoomOut, Info, Link as LinkIcon
} from 'lucide-react';

interface NewsDetailModalProps {
  news: NewsItem;
}

export const NewsDetailModal: React.FC<NewsDetailModalProps> = ({ news }) => {
  const [zoom, setZoom] = useState(1);
  const isGoogleDrive = news.pdfUrl?.includes('drive.google.com');

  const finalLink = news.pdfUrl || '#';

  return (
    <div className="fixed inset-0 z-[60] document-viewer-bg flex flex-col md:flex-row overflow-hidden animate-fade-in">
      
      {/* 1. Immersive Document View Canvas (Main Area) */}
      <div className="flex-1 relative flex flex-col min-h-0">
        
        {/* Top Professional Toolbar */}
        <div className="bg-oct-950/50 backdrop-blur-xl border-b border-white/10 p-4 flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 bg-oct-500 rounded-lg text-white flex items-center justify-center shadow-xl">
                <FileText size={20} />
             </div>
             <div>
                <h3 className="text-white font-bold text-sm leading-none mb-1">{news.title}</h3>
                <p className="text-[10px] text-oct-400 font-bold uppercase tracking-widest">{news.date} 発行アーカイブ</p>
             </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-white/5 rounded-full p-1 border border-white/10">
              <button onClick={() => setZoom(prev => Math.max(0.6, prev - 0.1))} className="p-2 text-oct-300 hover:text-white transition-colors"><ZoomOut size={16}/></button>
              <span className="text-[10px] font-mono text-white/50 w-12 text-center">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom(prev => Math.min(2.5, prev + 0.1))} className="p-2 text-oct-300 hover:text-white transition-colors"><ZoomIn size={16}/></button>
            </div>
            {news.pdfUrl && (
              <a 
                href={finalLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-oct-500 hover:bg-oct-400 text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-lg active:scale-95"
              >
                <ExternalLink size={14}/> {isGoogleDrive ? 'Driveで開く' : '別窓で開く'}
              </a>
            )}
          </div>
        </div>

        {/* The Paper Surface */}
        <div className="flex-1 overflow-auto p-4 md:p-12 lg:p-20 flex justify-center items-start custom-scrollbar">
          <div 
            className="document-page relative transition-transform duration-300 ease-out origin-top"
            style={{ 
              transform: `scale(${zoom})`,
              minHeight: '141.4%' 
            }}
          >
            <div className="paper-texture-overlay"></div>
            {news.previewImageUrl ? (
              <img 
                src={news.previewImageUrl} 
                alt="Original Newsletter Document" 
                className="w-full h-auto block"
                loading="eager"
              />
            ) : (
              <div className="w-full aspect-a4 flex flex-col items-center justify-center bg-white text-oct-100">
                 <FileText size={120} strokeWidth={0.5} className="animate-pulse" />
                 <p className="mt-8 font-bold text-xl text-oct-200">高画質プレビュー読込中...</p>
              </div>
            )}
            
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-black/5 to-transparent pointer-events-none"></div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
           <div className="bg-oct-950/60 backdrop-blur-md text-white/70 px-6 py-2 rounded-full text-[10px] font-bold tracking-[0.2em] border border-white/5 uppercase">
              Mousewheel to Scroll &middot; Drag to Move
           </div>
        </div>
      </div>

      {/* 2. Metadata & Link Section (Sidebar) */}
      <div className="w-full md:w-[400px] bg-white shrink-0 shadow-[0_0_80px_rgba(0,0,0,0.5)] z-30 flex flex-col border-l border-oct-100">
         <div className="p-10 border-b border-oct-50 bg-oct-50/20">
            <div className="flex items-center gap-3 text-oct-400 text-[10px] font-bold uppercase tracking-widest mb-4">
              <Calendar size={14}/> {news.date}
            </div>
            
            <h2 className="text-3xl font-bold text-oct-950 leading-tight mb-8 font-serif">
              {news.title}
            </h2>
            
            <div className="space-y-4">
               {news.pdfUrl ? (
                 <a 
                   href={finalLink} 
                   target="_blank"
                   rel="noopener noreferrer"
                   className="w-full flex items-center justify-center gap-3 bg-oct-900 text-white py-5 rounded-3xl text-sm font-bold shadow-2xl hover:bg-oct-800 transition-all hover:-translate-y-1 active:scale-95"
                 >
                   {isGoogleDrive ? <LinkIcon size={18}/> : <Download size={18}/>}
                   {isGoogleDrive ? 'Googleドライブで原文を読む' : 'PDF資料をダウンロード'}
                 </a>
               ) : (
                 <div className="p-4 bg-red-50 text-red-400 rounded-2xl text-[10px] font-bold flex items-center gap-2 border border-red-100">
                   <Info size={14}/> 原文リンクが設定されていません
                 </div>
               )}
               
               <div className="p-5 bg-white rounded-2xl border border-oct-100 shadow-sm">
                  <p className="text-[10px] font-bold text-oct-400 mb-2 uppercase tracking-widest">Digital Archive Info</p>
                  <p className="text-xs font-bold text-oct-900 break-all leading-relaxed">
                    {news.fileName || 'Archive_Material.pdf'}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-2 italic">
                    ※高精度スキャンにより文字を最適化しています。
                  </p>
               </div>
            </div>
         </div>

         <div className="flex-1 overflow-y-auto p-10 bg-white">
            <div className="flex items-center gap-2 mb-8">
               <div className="w-1.5 h-6 bg-oct-500 rounded-full"></div>
               <h4 className="text-[11px] font-bold text-oct-950 uppercase tracking-widest">主な掲載内容</h4>
            </div>
            <div 
              className="rich-text text-sm text-gray-600" 
              dangerouslySetInnerHTML={{ __html: news.content }} 
            />
         </div>

         <div className="p-10 border-t border-oct-50 text-center">
            <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest mb-4">Official Publication of OCT Library</p>
            <div className="flex justify-center gap-2 opacity-20">
              <div className="w-2 h-2 rounded-full bg-oct-950"></div>
              <div className="w-2 h-2 rounded-full bg-oct-950"></div>
              <div className="w-2 h-2 rounded-full bg-oct-950"></div>
            </div>
         </div>
      </div>
    </div>
  );
};
