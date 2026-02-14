import { useState } from 'react';
import { Loader2, FileText, Scissors } from 'lucide-react';
import { PDFFile, splitPDF, downloadPDF } from '../../utils/pdf';
import { FileDropzone } from '../FileDropzone';

interface SplitPDFProps {
  color?: string;
}

export function SplitPDF({ color = '#10B981' }: SplitPDFProps) {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<number[]>([]);
  const [processing, setProcessing] = useState(false);
  const [splitMode, setSplitMode] = useState<'extract' | 'all'>('extract');

  const togglePage = (pageNum: number) => {
    setPages(prev => 
      prev.includes(pageNum)
        ? prev.filter(p => p !== pageNum)
        : [...prev, pageNum].sort((a, b) => a - b)
    );
  };

  const selectAll = () => {
    if (!file) return;
    setPages(Array.from({ length: file.pageCount }, (_, i) => i));
  };

  const handleSplit = async () => {
    if (!file || (splitMode === 'extract' && pages.length === 0)) return;
    
    setProcessing(true);
    try {
      if (splitMode === 'all') {
        for (let i = 0; i < file.pageCount; i++) {
          const splitted = await splitPDF(file, [i]);
          downloadPDF(splitted, `${file.name.replace('.pdf', '')}_page_${i + 1}.pdf`);
        }
      } else {
        const splitted = await splitPDF(file, pages);
        downloadPDF(splitted, `${file.name.replace('.pdf', '')}_extracted.pdf`);
      }
    } catch (err) {
      console.error('Failed to split PDF:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleFileLoaded = (files: PDFFile[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setPages([]);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          multiple={false}
          onFilesLoaded={handleFileLoaded}
          color={color}
          bgColor="bg-gray-50 dark:bg-gray-900"
        />
      ) : (
        <div className="space-y-6">
          {/* File Info */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
            <div className="flex items-center gap-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${color}20` }}
              >
                <FileText size={24} style={{ color }} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{file.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{file.pageCount} pages</p>
              </div>
            </div>
            <button
              onClick={() => { setFile(null); setPages([]); }}
              className="text-sm font-medium"
              style={{ color }}
            >
              Change file
            </button>
          </div>

          {/* Mode Selection */}
          <div className="flex gap-3">
            <button
              onClick={() => setSplitMode('extract')}
              style={splitMode === 'extract' ? { backgroundColor: color } : {}}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                splitMode === 'extract'
                  ? 'text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Extract Pages
            </button>
            <button
              onClick={() => setSplitMode('all')}
              style={splitMode === 'all' ? { backgroundColor: color } : {}}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                splitMode === 'all'
                  ? 'text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Split All Pages
            </button>
          </div>

          {/* Page Selection */}
          {splitMode === 'extract' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-700 dark:text-gray-300">
                  Select pages to extract
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={selectAll}
                    className="text-sm font-medium"
                    style={{ color }}
                  >
                    Select All
                  </button>
                  <span className="text-gray-400">|</span>
                  <span className="text-sm text-gray-500">
                    {pages.length} selected
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-8 gap-2 max-h-64 overflow-y-auto p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                {Array.from({ length: file.pageCount }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => togglePage(i)}
                    style={pages.includes(i) ? { backgroundColor: color, borderColor: color } : {}}
                    className={`py-3 rounded-lg text-sm font-medium transition-all border-2 ${
                      pages.includes(i)
                        ? 'text-white border-transparent'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={handleSplit}
            disabled={processing || (splitMode === 'extract' && pages.length === 0)}
            style={{ backgroundColor: color }}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {processing ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Scissors size={20} />
            )}
            {splitMode === 'extract' ? `Extract ${pages.length} Pages` : `Split into ${file.pageCount} Files`}
          </button>
        </div>
      )}
    </div>
  );
}
