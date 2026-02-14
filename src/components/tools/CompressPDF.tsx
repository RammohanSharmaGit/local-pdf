import { useState } from 'react';
import { Loader2, FileText, Minimize2 } from 'lucide-react';
import { PDFFile, compressPDF, downloadPDF } from '../../utils/pdf';
import { FileDropzone } from '../FileDropzone';

type CompressionLevel = 'low' | 'medium' | 'high';

interface CompressPDFProps {
  color?: string;
}

export function CompressPDF({ color = '#EF4444' }: CompressPDFProps) {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [level, setLevel] = useState<CompressionLevel>('medium');
  const [processing, setProcessing] = useState(false);

  const handleFileLoaded = (files: PDFFile[]) => {
    if (files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    
    setProcessing(true);
    try {
      const compressed = await compressPDF(file, level);
      downloadPDF(compressed, `compressed_${file.name}`);
    } catch (err) {
      console.error('Failed to compress PDF:', err);
    } finally {
      setProcessing(false);
    }
  };

  const levels: { value: CompressionLevel; label: string; description: string; icon: string }[] = [
    { value: 'low', label: 'Maximum', description: 'Smallest size', icon: '🚀' },
    { value: 'medium', label: 'Balanced', description: 'Good quality', icon: '⚖️' },
    { value: 'high', label: 'Quality', description: 'Best quality', icon: '✨' },
  ];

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
              onClick={() => setFile(null)}
              className="text-sm font-medium"
              style={{ color }}
            >
              Change
            </button>
          </div>

          {/* Compression Level */}
          <div className="space-y-3">
            <p className="font-medium text-gray-700 dark:text-gray-300">
              Compression level
            </p>
            <div className="grid grid-cols-3 gap-3">
              {levels.map((l) => (
                <button
                  key={l.value}
                  onClick={() => setLevel(l.value)}
                  style={level === l.value ? { borderColor: color, backgroundColor: `${color}10` } : {}}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    level === l.value
                      ? 'border-current'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl mb-2 block">{l.icon}</span>
                  <p 
                    className="font-semibold"
                    style={level === l.value ? { color } : {}}
                  >
                    {l.label}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {l.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <p className="text-sm text-blue-700 dark:text-blue-400">
              {level === 'low' && '🔬 Maximum compression will significantly reduce file size but may noticeably reduce image quality.'}
              {level === 'medium' && '⚖️ Balanced compression offers a good trade-off between file size and quality.'}
              {level === 'high' && '✨ Quality compression maintains best possible quality with moderate file size reduction.'}
            </p>
          </div>

          {/* Action Button */}
          <button
            onClick={handleCompress}
            disabled={processing}
            style={{ backgroundColor: color }}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {processing ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Minimize2 size={20} />
            )}
            Compress PDF
          </button>
        </div>
      )}
    </div>
  );
}
