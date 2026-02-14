import { ReactNode } from 'react';

interface ToolCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  color: string;
  bgColor: string;
  onClick: () => void;
}

export function ToolCard({ title, description, icon, color, bgColor, onClick }: ToolCardProps) {
  return (
    <button
      onClick={onClick}
      className={`group relative p-12 rounded-2xl text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl ${bgColor}`}
    >
      <div className="flex flex-col items-center mb-8">
        <div className="p-6 rounded-2xl bg-white shadow-lg mb-6">
          <div style={{ color }}>{icon}</div>
        </div>
      </div>
      <h3 className="text-2xl font-bold mb-4" style={{ color: '#1F2937' }}>{title}</h3>
      <p className="text-lg px-4" style={{ color: '#6B7280', lineHeight: '1.7' }}>{description}</p>
    </button>
  );
}
