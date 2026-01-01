
import React, { useState, useRef, useEffect } from 'react';
import { NewsItem, Book, UploadStatus } from './types';
import { 
  Plus, Trash2, Edit2, X, Book as BookIcon, Search, ChevronRight, Code, Eye, Save, Image as ImageIcon, FileText, Upload, Loader2, Settings, Terminal, Copy, Check, ExternalLink, Link2, AlertCircle, Database, Layout
} from 'lucide-react';
import { createItem, updateItem, removeItem, RICH_TEXT_TEMPLATES, Template, compressImage, fileToBase64 } from './adminUtils';

interface AdminNewsTabProps {
  news: NewsItem[];
  books?: Book[];
}

export const AdminNewsTab: React.FC<AdminNewsTabProps> = ({ news, books = [] }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempTitle, setTempTitle] = useState('');
  const [tempDate, setTempDate] = useState('');
  const [tempContent, setTempContent] = useState('');
  const [tempPdfUrl, setTempPdfUrl] = useState('');
  const [tempPreviewUrl, setTempPreviewUrl] = useState('');
  const [tempFileName, setTempFileName] = useState('');
  
  const [editorMode, setEditorMode] = useState<'visual' | 'code'>('visual');
  const [processStatus, setProcessStatus] = useState<UploadStatus>('IDLE');
  
  const visualEditorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startEditing = (item: NewsItem) => {
    setEditingId(item.id);
    setTempTitle(item.title);
    setTempDate(item.date);
    setTempContent(item.content);
    setTempPdfUrl(item.pdfUrl || '');
    setTempPreviewUrl(item.previewImageUrl || '');
    setTempFileName(item.fileName || '');
  };

  const closeEditor = () => {
    setEditingId(null);
    setTempTitle('');
    setTempDate('');
    setTempContent('');
    setTempPdfUrl('');
    setTempPreviewUrl('');
    setTempFileName('');
    setProcessStatus('IDLE');
  };

  const handleSave = async () => {
    if (!editingId) return;
    let contentToSave = tempContent;
    if (editorMode === 'visual' && visualEditorRef.current) {
      contentToSave = visualEditorRef.current.innerHTML;
    }

    await updateItem('news', editingId, {
      title: tempTitle,
      date: tempDate,
      content: contentToSave,
      pdfUrl: tempPdfUrl,
      previewImageUrl: tempPreviewUrl,
      fileName: tempFileName
    });
    closeEditor();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setProcessStatus('OPTIMIZING');
    try {
      const compressedBlob = await compressImage(file);
      const base64 = await fileToBase64(compressedBlob);
      setTempPreviewUrl(base64);
      setProcessStatus('IDLE');
    } catch (err) {
      alert('プレビュー画像の処理に失敗しました');
      setProcessStatus('ERROR');
    }
  };

  const insertTemplate = (template: Template) => {
    if (editorMode === 'visual' && visualEditorRef.current) {
      document.execCommand('insertHTML', false, template.html + (template.isInline ? '' : '<p><br></p>'));
    } else {
      setTempContent(prev => prev + template.html);
    }
  };

  useEffect(() => {
    if (editorMode === 'visual' && visualEditorRef.current && editingId) {
      visualEditorRef.current.innerHTML = tempContent;
    }
  }, [editorMode, editingId]);

  const handleCreateNew = async () => {
    const today = new Date().toISOString().split('T')[0];
    const newId = await createItem('news', {
      title: '新しい図書館だより',
      date: today,
      content: '<p>内容を入力してください</p>',
      pdfUrl: '',
      previewImageUrl: '',
      fileName: 'newsletter.pdf'
    });
    if (newId) {
        const newItem = { id: newId, title: '新しい図書館だより', date: today, content: '<p>内容を入力してください</p>', pdfUrl: '', previewImageUrl: '', fileName: 'newsletter.pdf' };
        startEditing(newItem);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      <div className="flex justify-between items-center px-4">
        <div>
          <h3 className="font-bold text-2xl text-oct-950">図書館だより管理</h3>
          <p className="text-sm text-gray-400">バックナンバーの登録・編集</p>
        </div>
        <button 
          onClick={handleCreateNew} 
          className="bg-oct-900 text-white px-8 py-4 rounded-2xl text-sm font-bold shadow-xl hover:bg-oct-800 transition-all flex items-center gap-2"
        >
          <Plus size={18}/> 新規作成
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 p-4">
        {news.map(item => (
          <div key={item.id} onClick={() => startEditing(item)} className="group bg-white p-6 rounded-[2.5rem] border border-oct-100 shadow-sm hover:shadow-xl transition-all cursor-pointer flex gap-6 items-center">
            <div className="w-20 h-28 bg-oct-50 rounded-xl overflow-hidden shrink-0 shadow-inner">
               {item.previewImageUrl ? (
                 <img src={item.previewImageUrl} className="w-full h-full object-cover" alt="Preview" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-oct-200"><FileText size={32}/></div>
               )}
            </div>
            <div className="flex-1 min-w-0">
               <span className="text-[10px] font-bold text-oct-300 tracking-widest uppercase">{item.date}</span>
               <h4 className="font-bold text-lg text-oct-950 truncate mb-1">{item.title}</h4>
               <p className="text-[10px] text-gray-400 truncate">{item.fileName || 'PDFリンク未設定'}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); removeItem('news', item.id); }} className="text-red-200 hover:text-red-500 p-2"><Trash2 size={20}/></button>
          </div>
        ))}
      </div>

      {editingId && (
        <div className="fixed inset-0 z-50 bg-oct-950/90 backdrop-blur-md flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-6xl h-[90vh] rounded-[3rem] shadow-2xl flex flex-col md:flex-row overflow-hidden animate-scale-up">
              
              {/* Sidebar: Metadata & Files */}
              <div className="w-full md:w-80 bg-oct-50 border-r border-oct-100 flex flex-col shrink-0 overflow-y-auto">
                 <div className="p-8 border-b border-oct-100">
                    <h4 className="font-bold text-oct-950 flex items-center gap-2 mb-1"><Settings size={18}/> 資料設定</h4>
                    <p className="text-[10px] text-gray-400">PDFリンクや日付の設定</p>
                 </div>
                 
                 <div className="p-8 space-y-8 flex-1">
                    <div>
                       <label className="block text-[10px] font-bold text-oct-400 mb-2 uppercase tracking-widest">Date</label>
                       <input type="date" value={tempDate} onChange={e => setTempDate(e.target.value)} className="w-full p-4 rounded-2xl bg-white border border-oct-100 outline-none focus:ring-2 ring-oct-200 text-sm font-mono" />
                    </div>

                    <div>
                       <label className="block text-[10px] font-bold text-oct-400 mb-2 uppercase tracking-widest flex justify-between items-center">
                         Google Drive / PDF URL
                         <span className="text-oct-300 font-normal normal-case"><Link2 size={12} className="inline mr-1"/>必須</span>
                       </label>
                       <textarea 
                        value={tempPdfUrl} 
                        onChange={e => setTempPdfUrl(e.target.value)} 
                        className="w-full p-4 rounded-2xl bg-white border border-oct-100 outline-none focus:ring-2 ring-oct-200 text-[10px] h-24 font-mono leading-relaxed resize-none" 
                        placeholder="https://drive.google.com/file/d/..." 
                       />
                       <p className="mt-2 text-[9px] text-gray-400 flex items-start gap-1">
                         <AlertCircle size={10} className="shrink-0 mt-0.5" />
                         Googleドライブの「共有」から「リンクを知っている全員」に変更してURLを貼ってください。
                       </p>
                    </div>

                    <div>
                       <label className="block text-[10px] font-bold text-oct-400 mb-2 uppercase tracking-widest">Preview Image</label>
                       <div className="aspect-[3/4] w-full bg-white rounded-2xl border-2 border-dashed border-oct-200 overflow-hidden relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                          {tempPreviewUrl ? (
                            <img src={tempPreviewUrl} className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" alt="Preview" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-oct-200">
                               <ImageIcon size={32} strokeWidth={1} />
                               <span className="text-[10px] mt-2 font-bold">画像をアップロード</span>
                            </div>
                          )}
                          {processStatus === 'OPTIMIZING' && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 className="animate-spin text-oct-500" /></div>}
                          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                       </div>
                    </div>
                 </div>

                 <div className="p-8 border-t border-oct-100 bg-white flex flex-col gap-3">
                    <button onClick={handleSave} className="w-full py-4 bg-oct-900 text-white rounded-2xl font-bold shadow-xl flex items-center justify-center gap-2 hover:bg-oct-800 transition-all">
                      <Save size={18}/> 変更を保存
                    </button>
                    <button onClick={closeEditor} className="w-full py-3 text-gray-400 font-bold hover:text-gray-900 transition-colors">キャンセル</button>
                 </div>
              </div>

              {/* Main Area: Rich Text Editor */}
              <div className="flex-1 flex flex-col bg-white overflow-hidden">
                 <div className="p-4 border-b border-oct-50 flex items-center justify-between px-8 bg-oct-50/20">
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                       {RICH_TEXT_TEMPLATES.map(t => (
                         <button key={t.label} onClick={() => insertTemplate(t)} className="whitespace-nowrap px-3 py-1.5 hover:bg-white hover:shadow-sm rounded-lg text-[10px] font-bold text-oct-600 border border-transparent hover:border-oct-100 transition-all">{t.label}</button>
                       ))}
                    </div>
                    <div className="flex bg-oct-100 p-1 rounded-lg ml-4">
                      <button onClick={() => setEditorMode('visual')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold transition-all ${editorMode === 'visual' ? 'bg-white shadow text-oct-900' : 'text-oct-400'}`}>Visual</button>
                      <button onClick={() => setEditorMode('code')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold transition-all ${editorMode === 'code' ? 'bg-white shadow text-oct-900' : 'text-oct-400'}`}>HTML</button>
                    </div>
                 </div>

                 <div className="flex-1 overflow-y-auto p-12 bg-[#fafafa]">
                    <div className="max-w-3xl mx-auto bg-white min-h-full p-16 shadow-2xl border border-oct-50">
                       <input 
                         value={tempTitle} 
                         onChange={e => setTempTitle(e.target.value)} 
                         className="w-full text-4xl font-bold mb-12 border-none outline-none placeholder-oct-100 font-serif leading-tight" 
                         placeholder="記事のタイトル" 
                       />
                       
                       {editorMode === 'visual' ? (
                          <div 
                            ref={visualEditorRef} 
                            contentEditable 
                            suppressContentEditableWarning 
                            onBlur={(e) => setTempContent(e.currentTarget.innerHTML)}
                            className="rich-text outline-none min-h-[500px]" 
                          />
                       ) : (
                          <textarea 
                            value={tempContent} 
                            onChange={e => setTempContent(e.target.value)} 
                            className="w-full h-[500px] font-mono text-sm text-gray-500 bg-gray-50 p-6 rounded-xl outline-none" 
                          />
                       )}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
