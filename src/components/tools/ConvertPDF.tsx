import { useState, useCallback } from 'react';
import { Download, Loader2, FileText, Image as ImageIcon } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { PDFFile, extractAllPages, downloadPDF } from '../../utils/pdf';
import { FileDropzone } from '../FileDropzone';

interface ConvertPDFProps {
  color?: string;
}

export function ConvertPDF({ color = '#8B5CF6' }: ConvertPDFProps) {
  const [file, setFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [convertMode, setConvertMode] = useState<'pdf-to-images' | 'images-to-pdf'>('pdf-to-images');
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const handleFileLoaded = (files: PDFFile[]) => {
    if (files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleImageFiles = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const images = Array.from(e.target.files).filter(f => 
        f.type.startsWith('image/')
      );
      setImageFiles(images);
    }
  }, []);

  const convertToImages = async () => {
    if (!file) return;
    
    setProcessing(true);
    try {
      const pages = await extractAllPages(file);
      for (let i = 0; i < pages.length; i++) {
        const blob = new Blob([new Uint8Array(pages[i])], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${file.name.replace('.pdf', '')}_page_${i + 1}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to convert PDF:', err);
    } finally {
      setProcessing(false);
    }
  };

  const convertToPDF = async () => {
    if (imageFiles.length === 0) return;
    
    setProcessing(true);
    try {
      const pdfDoc = await PDFDocument.create();
      
      for (const imageFile of imageFiles) {
        const imageBytes = await imageFile.arrayBuffer();
        let image;
        
        if (imageFile.type === 'image/png') {
          image = await pdfDoc.embedPng(imageBytes);
        } else if (imageFile.type === 'image/jpeg') {
          image = await pdfDoc.embedJpg(imageBytes);
        }
        
        if (image) {
          const page = pdfDoc.addPage([image.width, image.height]);
          page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height,
          });
        }
      }
      
      const pdfBytes = await pdfDoc.save();
      downloadPDF(new Uint8Array(pdfBytes), 'converted.pdf');
    } catch (err) {
      console.error('Failed to convert images to PDF:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-3 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl">
        <button
          onClick={() => { setConvertMode('pdf-to-images'); setFile(null); setImageFiles([]); }}
          style={convertMode === 'pdf-to-images' ? { backgroundColor: color } : {}}
          className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
            convertMode === 'pdf-to-images'
              ? 'text-white'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
          }`}
        >
          <FileText size={18} className="inline mr-2" />
          PDF to Images
        </button>
        <button
          onClick={() => { setConvertMode('images-to-pdf'); setFile(null); setImageFiles([]); }}
          style={convertMode === 'images-to-pdf' ? { backgroundColor: color } : {}}
          className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
            convertMode === 'images-to-pdf'
              ? 'text-white'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
          }`}
        >
          <ImageIcon size={18} className="inline mr-2" />
          Images to PDF
        </button>
      </div>

      {convertMode === 'pdf-to-images' ? (
        !file ? (
          <FileDropzone
            multiple={false}
            onFilesLoaded={handleFileLoaded}
            color={color}
            bgColor="bg-gray-50 dark:bg-gray-900"
          />
        ) : (
          <div className="space-y-4">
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

            <button
              onClick={convertToImages}
              disabled={processing}
              style={{ backgroundColor: color }}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {processing ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Download size={20} />
              )}
              Extract All {file.pageCount} Pages as PDFs
            </button>
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-10 text-center hover:border-gray-400 transition-colors cursor-pointer"
            style={{ borderColor: undefined }}
            onClick={() => document.getElementById('image-input')?.click()}
          >
            <input
              id="image-input"
              type="file"
              accept="image/png,image/jpeg"
              multiple
              onChange={handleImageFiles}
              className="hidden"
            />
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: `${color}15` }}
            >
              <ImageIcon size={32} style={{ color }} />
            </div>
            <p className="text-gray-700 dark:text-gray-300 font-semibold mb-2">
              Click to select images
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Supports PNG and JPEG files
            </p>
          </div>

          {imageFiles.length > 0 && (
            <div className="space-y-2">
              <p className="font-medium text-gray-700 dark:text-gray-300">
                {imageFiles.length} images selected
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-48 overflow-y-auto">
                {imageFiles.map((img, i) => (
                  <div key={i} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 rounded-lg p-2">
                    <ImageIcon size={16} style={{ color }} />
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{img.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {imageFiles.length > 0 && (
            <button
              onClick={convertToPDF}
              disabled={processing}
              style={{ backgroundColor: color }}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {processing ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Download size={20} />
              )}
              Convert {imageFiles.length} Images to PDF
            </button>
          )}
        </div>
      )}
    </div>
  );
}
