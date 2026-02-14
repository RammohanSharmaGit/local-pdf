import { useState, useCallback } from 'react';
import { Download, Loader2, RotateCw, ArrowUp, ArrowDown, X } from 'lucide-react';
import { PDFFile, organizePDF, downloadPDF } from '../../utils/pdf';
import { FileDropzone } from '../FileDropzone';
import { clsx } from 'clsx';

interface PageItem {
  originalIndex: number;
  rotation: number;
}

interface OrganizePDFProps {
  color?: string;
}

export function OrganizePDF({ color = '#F59E0B' }: OrganizePDFProps) {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [processing, setProcessing] = useState(false);

  const handleFileLoaded = (files: PDFFile[]) => {
    if (files.length > 0) {
      const pdfFile = files[0];
      setFile(pdfFile);
      setPages(
        Array.from({ length: pdfFile.pageCount }, (_, i) => ({
          originalIndex: i,
          rotation: 0,
        }))
      );
    }
  };

  const movePage = useCallback((fromIndex: number, direction: 'up' | 'down') => {
    setPages(prev => {
      const newPages = [...prev];
      const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
      if (toIndex < 0 || toIndex >= newPages.length) return prev;
      [newPages[fromIndex], newPages[toIndex]] = [newPages[toIndex], newPages[fromIndex]];
      return newPages;
    });
  }, []);

  const rotatePage = useCallback((index: number) => {
    setPages(prev =>
      prev.map((page, i) =>
        i === index ? { ...page, rotation: (page.rotation + 90) % 360 } : page
      )
    );
  }, []);

  const removePage = useCallback((index: number) => {
    setPages(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSave = async () => {
    if (!file || pages.length === 0) return;
    
    setProcessing(true);
    try {
      const rotations = new Map<number, number>();
      pages.forEach((p, i) => {
        if (p.rotation !== 0) {
          rotations.set(i, p.rotation);
        }
      });
      
      const pageOrder = pages.map(p => p.originalIndex);
      const result = await organizePDF(file, pageOrder, rotations);
      downloadPDF(result, `organized_${file.name}`);
    } catch (err) {
      console.error('Failed to organize PDF:', err);
    } finally {
      setProcessing(false);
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
                <RotateCw size={24} style={{ color }} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{file.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{pages.length} pages</p>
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

          {/* Page List */}
          <div className="space-y-3">
            <p className="font-medium text-gray-700 dark:text-gray-300">
              Drag to reorder or use buttons
            </p>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {pages.map((page, index) => (
                <div
                  key={`${page.originalIndex}-${index}`}
                  className="flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 hover:shadow-md transition-shadow"
                >
                  <span 
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold"
                    style={{ backgroundColor: `${color}20`, color }}
                  >
                    {index + 1}
                  </span>
                  
                  <span className="text-xs text-gray-500 dark:text-gray-400 w-16">
                    Page {page.originalIndex + 1}
                  </span>
                  
                  <button
                    onClick={() => movePage(index, 'up')}
                    disabled={index === 0}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 rounded-lg transition-colors"
                  >
                    <ArrowUp size={16} />
                  </button>
                  
                  <button
                    onClick={() => movePage(index, 'down')}
                    disabled={index === pages.length - 1}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 rounded-lg transition-colors"
                  >
                    <ArrowDown size={16} />
                  </button>

                  <button
                    onClick={() => rotatePage(index)}
                    className={clsx(
                      'p-2 rounded-lg transition-colors',
                      page.rotation !== 0
                        ? 'text-white'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    )}
                    style={page.rotation !== 0 ? { backgroundColor: color } : {}}
                  >
                    <RotateCw 
                      size={18}
                      style={{ transform: `rotate(${page.rotation}deg)` }}
                    />
                  </button>

                  <button
                    onClick={() => removePage(index)}
                    className="ml-auto p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleSave}
            disabled={processing || pages.length === 0}
            style={{ backgroundColor: color }}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {processing ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Download size={20} />
            )}
            Save Organized PDF
          </button>
        </div>
      )}
    </div>
  );
}
