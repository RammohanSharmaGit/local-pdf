import { useCallback, useState } from 'react';
import { Upload, X, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { PDFFile, loadPDF } from '../utils/pdf';

interface FileDropzoneProps {
  onFilesLoaded: (files: PDFFile[]) => void;
  multiple?: boolean;
  accept?: string;
  color?: string;
  bgColor?: string;
}

export function FileDropzone({ 
  onFilesLoaded, 
  multiple = true, 
  accept = '.pdf',
  color = '#EF4444',
  bgColor = 'bg-gray-50 dark:bg-gray-800'
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    setLoading(true);
    setError(null);
    
    try {
      const pdfFiles: PDFFile[] = [];
      const fileArray = Array.from(fileList);
      
      for (const file of fileArray) {
        if (!file.name.toLowerCase().endsWith('.pdf')) {
          setError(`Skipped ${file.name} - not a PDF`);
          continue;
        }
        const pdfFile = await loadPDF(file as File);
        pdfFiles.push(pdfFile);
      }
      
      if (pdfFiles.length === 0) {
        setError('No valid PDF files found');
        return;
      }
      
      if (multiple) {
        setFiles(prev => [...prev, ...pdfFiles]);
        onFilesLoaded([...files, ...pdfFiles]);
      } else {
        setFiles(pdfFiles);
        onFilesLoaded(pdfFiles);
      }
    } catch (err) {
      setError('Failed to load PDF files');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [files, multiple, onFilesLoaded]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  const removeFile = useCallback((index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onFilesLoaded(newFiles);
  }, [files, onFilesLoaded]);

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        style={{ borderColor: isDragging ? color : undefined }}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer ${
          isDragging 
            ? 'scale-[1.02] shadow-lg' 
            : 'hover:shadow-md'
        } ${bgColor}`}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {loading ? (
          <div className="flex flex-col items-center">
            <Loader2 size={56} style={{ color }} className="animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400 font-medium">Loading files...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 transition-transform duration-300"
              style={{ backgroundColor: `${color}15` }}
            >
              <Upload size={36} style={{ color }} />
            </div>
            <p className="text-gray-700 dark:text-gray-300 font-semibold text-lg mb-2">
              Drop PDF files here
            </p>
            <p className="text-gray-500 dark:text-gray-400">
              or click to browse your computer
            </p>
          </div>
        )}
        
        {isDragging && (
          <div 
            className="absolute inset-0 rounded-2xl opacity-20 animate-pulse"
            style={{ backgroundColor: color }}
          />
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-600 dark:text-red-400">
          <AlertCircle size={18} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${color}15` }}
                >
                  <FileText size={24} style={{ color }} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {file.pageCount} page{file.pageCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-green-500">
                  <CheckCircle size={16} />
                  <span className="text-xs font-medium">Ready</span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X size={18} className="text-gray-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
