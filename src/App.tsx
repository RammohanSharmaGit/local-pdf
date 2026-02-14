import { useState } from 'react';
import { 
  Combine, 
  Scissors, 
  RotateCw, 
  Image, 
  Minimize2, 
  FileText, 
  ArrowLeft,
  Check,
  Shield
} from 'lucide-react';
import { MergePDF } from './components/tools/MergePDF';
import { SplitPDF } from './components/tools/SplitPDF';
import { OrganizePDF } from './components/tools/OrganizePDF';
import { ConvertPDF } from './components/tools/ConvertPDF';
import { CompressPDF } from './components/tools/CompressPDF';
import { ToolCard } from './components/ToolCard';

type Tool = 'merge' | 'split' | 'organize' | 'convert' | 'compress' | null;

interface ToolInfo {
  id: Tool;
  name: string;
  description: string;
  shortDesc: string;
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
}

const tools: ToolInfo[] = [
  { 
    id: 'merge', 
    name: 'Merge PDF', 
    description: 'Combine multiple PDFs into one document', 
    shortDesc: 'Combine multiple PDFs',
    icon: <Combine size={28} />,
    color: '#3B82F6',
    bgGradient: 'bg-blue-100'
  },
  { 
    id: 'split', 
    name: 'Split PDF', 
    description: 'Extract pages or split into individual files', 
    shortDesc: 'Extract pages from PDF',
    icon: <Scissors size={28} />,
    color: '#10B981',
    bgGradient: 'bg-green-100'
  },
  { 
    id: 'organize', 
    name: 'Organize PDF', 
    description: 'Reorder, rotate, and arrange pages', 
    shortDesc: 'Reorder & rotate pages',
    icon: <RotateCw size={28} />,
    color: '#F59E0B',
    bgGradient: 'bg-orange-100'
  },
  { 
    id: 'convert', 
    name: 'Convert PDF', 
    description: 'Convert between PDF and images', 
    shortDesc: 'PDF to images & vice versa',
    icon: <Image size={28} />,
    color: '#8B5CF6',
    bgGradient: 'bg-purple-100'
  },
  { 
    id: 'compress', 
    name: 'Compress PDF', 
    description: 'Reduce file size while maintaining quality', 
    shortDesc: 'Reduce PDF file size',
    icon: <Minimize2 size={28} />,
    color: '#EF4444',
    bgGradient: 'bg-red-100'
  },
];

function App() {
  const [selectedTool, setSelectedTool] = useState<Tool>(null);

  const currentTool = tools.find(t => t.id === selectedTool);

  const renderTool = () => {
    switch (selectedTool) {
      case 'merge':
        return <MergePDF color="#3B82F6" />;
      case 'split':
        return <SplitPDF color="#10B981" />;
      case 'organize':
        return <OrganizePDF color="#F59E0B" />;
      case 'convert':
        return <ConvertPDF color="#8B5CF6" />;
      case 'compress':
        return <CompressPDF color="#EF4444" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5E6D3]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30">
              <FileText className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">LocalPDF</h1>
              <p className="text-xs text-gray-500">Offline PDF Toolkit</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
            <Shield className="text-green-500" size={14} />
            <span className="text-xs font-medium text-green-700">100% Offline</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {!selectedTool ? (
          <>
            {/* Hero Section */}
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold text-gray-900 mb-6">
                Your PDF Toolkit
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                All the PDF tools you need, right on your desktop. 
                No internet required — your files never leave your device.
              </p>
            </div>

            {/* Tool Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 max-w-5xl mx-auto">
              {tools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  title={tool.name}
                  description={tool.shortDesc}
                  icon={tool.icon}
                  color={tool.color}
                  bgColor={tool.bgGradient}
                  onClick={() => setSelectedTool(tool.id)}
                />
              ))}
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Shield className="text-blue-500" size={32} />
                </div>
                <h3 className="font-bold text-gray-900 mb-4 text-xl">Private & Secure</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  All processing happens locally. Your files are never uploaded to any server.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Check className="text-green-500" size={32} />
                </div>
                <h3 className="font-bold text-gray-900 mb-4 text-xl">Fast Processing</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Process PDFs instantly without waiting for uploads or downloads.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Minimize2 className="text-purple-500" size={32} />
                </div>
                <h3 className="font-bold text-gray-900 mb-4 text-xl">No Limits</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  No file size limits, no watermarks, no subscriptions required.
                </p>
              </div>
            </div>
          </>
        ) : (
          /* Tool View */
          <div>
            {/* Back Button & Tool Header */}
            <div className="mb-8">
              <button
                onClick={() => setSelectedTool(null)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
              >
                <ArrowLeft size={20} />
                <span className="font-medium">Back to tools</span>
              </button>
              
              <div className="flex items-center gap-4">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                  style={{ backgroundColor: currentTool?.color }}
                >
                  <div className="text-white">{currentTool?.icon}</div>
                </div>
                <div>
                  <h2 
                    className="text-3xl font-bold"
                    style={{ color: currentTool?.color }}
                  >
                    {currentTool?.name}
                  </h2>
                  <p className="text-gray-600">
                    {currentTool?.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Tool Content */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              {renderTool()}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm text-gray-500">
            LocalPDF v1.0.0 — All operations performed locally on your device
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
