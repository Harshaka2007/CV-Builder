import React from 'react';
import { ResumeData, TemplateId } from '../types';
import { ModernTemplate, ClassicTemplate, MinimalTemplate } from './Templates';

interface PreviewProps {
  data: ResumeData;
  template: TemplateId;
  scale?: number;
  id?: string;
}

export const Preview: React.FC<PreviewProps> = ({ data, template, scale = 1, id }) => {
  
  const renderTemplate = () => {
    switch (template) {
      case 'modern': return <ModernTemplate data={data} />;
      case 'classic': return <ClassicTemplate data={data} />;
      case 'minimal': return <MinimalTemplate data={data} />;
      default: return <ModernTemplate data={data} />;
    }
  };

  // 210mm x 297mm (A4) aspect ratio wrapper
  return (
    <div 
      id={id}
      className="bg-white shadow-2xl mx-auto print-container transition-all duration-300"
      style={{
        width: '210mm',
        minHeight: '297mm',
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
      }}
    >
      {renderTemplate()}
    </div>
  );
};