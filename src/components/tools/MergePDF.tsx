import { useState } from 'react';
import { Download, Loader2, Combine } from 'lucide-react';
import { PDFFile, mergePDFs, downloadPDF } from '../../utils/pdf';
import { FileDropzone } from '../FileDropzone';

interface MergePDFProps {
  color?: string;
}

export function MergePDF({ color = '#3B82F6' }: MergePDFProps) {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [processing, setProcessing] = useState(false);

  const handleMerge = async () => {
    if (files.length < 2) return;
    
    setProcessing(true);
    try {
      const merged = await mergePDFs(files);
      downloadPDF(merged, 'merged.pdf');
    } catch (err) {
      console.error('Failed to merge PDFs:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple={true}
        onFilesLoaded={setFiles}
        color={color}
        bgColor="bg-gray-50 dark:bg-gray-900"
      />

      {files.length >= 2 && (
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${color}20` }}
            >
              <Combine size={20} style={{ color }} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">
                {files.length} files selected
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Ready to merge into one document
              </p>
            </div>
          </div>
          <button
            onClick={handleMerge}
            disabled={processing}
            style={{ backgroundColor: color }}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {processing ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Download size={20} />
            )}
            Merge PDFs
          </button>
        </div>
      )}
    </div>
  );
}
