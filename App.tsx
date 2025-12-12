import React, { useState, useEffect, useRef } from 'react';
import { Editor } from './components/Editor';
import { Preview } from './components/Preview';
import { INITIAL_RESUME_DATA, ResumeData, TemplateId, Experience, Education, Skill } from './types';
import { 
  Printer, Download, LayoutTemplate, Sparkles, 
  Upload, FileJson, FileType, FileText, ChevronDown, Image as ImageIcon, File,
  Monitor, Smartphone, Apple, X
} from 'lucide-react';
import { Button } from './components/UIComponents';
import html2canvas from 'html2canvas';
import { 
    Document, Packer, Paragraph, TextRun, HeadingLevel, 
    AlignmentType, TabStopType, TabStopPosition, BorderStyle,
    Table, TableRow, TableCell, WidthType, ShadingType
} from 'docx';
import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import * as GeminiService from './services/gemini';

// Simple Modal Component for App Download
const AppDownloadModal = ({ onClose, onInstall }: { onClose: () => void, onInstall: () => void }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
      <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Get GeminiCV App</h2>
          <p className="text-slate-400 text-sm mt-1">Install for the best experience</p>
        </div>
        <button onClick={onClose} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
          <X size={18} />
        </button>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <button onClick={onInstall} className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-slate-100 hover:border-primary-500 hover:bg-primary-50 transition-all group">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Monitor size={24} />
            </div>
            <span className="font-semibold text-slate-800">Windows</span>
            <span className="text-xs text-slate-500 mt-1">Download</span>
          </button>

          <button onClick={onInstall} className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-slate-100 hover:border-primary-500 hover:bg-primary-50 transition-all group">
            <div className="w-12 h-12 bg-slate-100 text-slate-900 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Apple size={24} />
            </div>
            <span className="font-semibold text-slate-800">Mac OS</span>
            <span className="text-xs text-slate-500 mt-1">Download</span>
          </button>

          <button onClick={onInstall} className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-slate-100 hover:border-green-500 hover:bg-green-50 transition-all group">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Smartphone size={24} />
            </div>
            <span className="font-semibold text-slate-800">Android</span>
            <span className="text-xs text-slate-500 mt-1">Install APK</span>
          </button>

          <button onClick={() => alert("To install on iOS:\n1. Tap the 'Share' button in Safari\n2. Scroll down and tap 'Add to Home Screen'")} className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-slate-100 hover:border-gray-500 hover:bg-gray-50 transition-all group">
            <div className="w-12 h-12 bg-gray-100 text-gray-900 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Apple size={24} />
            </div>
            <span className="font-semibold text-slate-800">iOS</span>
            <span className="text-xs text-slate-500 mt-1">Get App</span>
          </button>
        </div>

        <div className="mt-6 p-4 bg-slate-50 rounded-lg text-sm text-slate-600">
          <p className="flex items-start gap-2">
            <span className="text-primary-600 font-bold">Note:</span> 
            This is a Progressive Web App (PWA). It works offline and installs directly to your device without an app store.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default function App() {
  const [data, setData] = useState<ResumeData>(INITIAL_RESUME_DATA);
  const [template, setTemplate] = useState<TemplateId>('modern');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [scale, setScale] = useState(0.8);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showAppModal, setShowAppModal] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    } else {
      alert("App installation is handled by your browser. Look for the 'Install' icon in your address bar, or 'Add to Home Screen' in your browser menu.");
    }
  };

  // Auto-scale preview based on container width
  useEffect(() => {
    const handleResize = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth;
        // 210mm is approx 794px. Add some padding (e.g. 48px * 2)
        const targetWidth = 794 + 96; 
        const newScale = Math.min(Math.max(containerWidth / targetWidth, 0.4), 1);
        setScale(newScale);
      }
    };
    
    // Only resize on desktop split view
    if (window.innerWidth >= 1024) {
      window.addEventListener('resize', handleResize);
      handleResize();
    } else {
        setScale(0.6); // Fixed scale for mobile preview mode
    }

    return () => window.removeEventListener('resize', handleResize);
  }, [activeTab]);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);

    try {
        // Handle JSON
        if (file.name.endsWith('.json')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const parsed = JSON.parse(event.target?.result as string);
                    if (parsed.personal && Array.isArray(parsed.experience)) {
                        setData(parsed);
                    } else {
                        alert('Invalid resume JSON format.');
                    }
                } catch (err) {
                    alert('Failed to parse JSON file.');
                } finally {
                    setIsImporting(false);
                }
            };
            reader.readAsText(file);
        } 
        // Handle DOCX
        else if (file.name.endsWith('.docx')) {
             const reader = new FileReader();
             reader.onload = async (event) => {
                 try {
                     const arrayBuffer = event.target?.result as ArrayBuffer;
                     const result = await mammoth.extractRawText({ arrayBuffer });
                     const rawText = result.value;
                     
                     // Parse with AI
                     const parsedData = await GeminiService.parseResumeFromText(rawText);
                     
                     // Merge with default structure and generate IDs
                     const newData: ResumeData = {
                         personal: { ...INITIAL_RESUME_DATA.personal, ...parsedData.personal },
                         summary: parsedData.summary || "",
                         experience: parsedData.experience?.map(e => ({
                             ...e, 
                             id: Math.random().toString(36).substr(2, 9),
                             current: e.current || false,
                             endDate: e.endDate || ""
                         })) || [],
                         education: parsedData.education?.map(e => ({
                             ...e, 
                             id: Math.random().toString(36).substr(2, 9),
                             current: e.current || false,
                             endDate: e.endDate || ""
                         })) || [],
                         skills: parsedData.skills?.map(s => ({
                             ...s, 
                             id: Math.random().toString(36).substr(2, 9),
                             level: s.level || "Intermediate"
                         })) || []
                     };

                     setData(newData);
                 } catch (err) {
                     console.error(err);
                     alert('Failed to import DOCX. Please try again or check the file.');
                 } finally {
                     setIsImporting(false);
                 }
             };
             reader.readAsArrayBuffer(file);
        } else {
            alert('Unsupported file type. Please upload .json or .docx');
            setIsImporting(false);
        }

        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (e) {
        setIsImporting(false);
        alert("An unexpected error occurred during import.");
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.personal.fullName.replace(/\s+/g, '_')}_resume.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleExportMarkdown = () => {
    const { personal, summary, experience, education, skills } = data;
    let md = `# ${personal.fullName}\n\n`;
    
    // Contact
    const contact = [];
    if (personal.email) contact.push(`Email: ${personal.email}`);
    if (personal.phone) contact.push(`Phone: ${personal.phone}`);
    if (personal.location) contact.push(`Location: ${personal.location}`);
    if (personal.website) contact.push(`Website: ${personal.website}`);
    if (personal.linkedin) contact.push(`LinkedIn: ${personal.linkedin}`);
    
    md += contact.join(' | ') + '\n\n';
    
    // Summary
    if (summary) {
      md += `## Professional Summary\n\n${summary}\n\n`;
    }
    
    // Experience
    if (experience.length > 0) {
      md += `## Experience\n\n`;
      experience.forEach(exp => {
        md += `### ${exp.position}\n`;
        md += `**${exp.company}** | ${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}\n\n`;
        md += `${exp.description}\n\n`;
      });
    }
    
    // Education
    if (education.length > 0) {
      md += `## Education\n\n`;
      education.forEach(edu => {
        md += `### ${edu.school}\n`;
        md += `${edu.degree} in ${edu.field} | ${edu.startDate} - ${edu.endDate || 'Present'}\n\n`;
      });
    }
    
    // Skills
    if (skills.length > 0) {
      md += `## Skills\n\n`;
      md += skills.map(s => s.name).join(', ') + '\n';
    }

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${personal.fullName.replace(/\s+/g, '_')}_resume.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleExportHtml = () => {
    const element = document.getElementById('resume-preview');
    if (!element) return;
    
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.transform = 'none';
    clone.style.margin = '0 auto';
    clone.classList.remove('shadow-2xl');
    
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${data.personal.fullName} - Resume</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script>
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              sans: ['Inter', 'sans-serif'],
            },
            colors: {
              primary: {
                50: '#f0f9ff',
                100: '#e0f2fe',
                500: '#0ea5e9',
                600: '#0284c7',
                700: '#0369a1',
              }
            }
          }
        }
      }
    </script>
    <style>
      body { background-color: #f3f4f6; min-height: 100vh; display: flex; justify-content: center; padding: 20px; }
      @media print {
        body { background-color: white; padding: 0; display: block; }
        #resume-preview { margin: 0; box-shadow: none; }
      }
    </style>
</head>
<body>
    ${clone.outerHTML}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.personal.fullName.replace(/\s+/g, '_')}_CV.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleExportPNG = async () => {
    setIsExporting(true);
    const element = document.getElementById('resume-preview');
    if (!element) {
        setIsExporting(false);
        return;
    }
    
    // Create a clone to render at full scale for high quality
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.style.position = 'fixed';
    clone.style.top = '-10000px';
    clone.style.left = '0';
    clone.style.zIndex = '-1';
    document.body.appendChild(clone);

    try {
        const canvas = await html2canvas(clone, {
            scale: 2, // 2x resolution
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false
        });
        
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = url;
        link.download = `${data.personal.fullName.replace(/\s+/g, '_')}_resume.png`;
        link.click();
    } catch (e) {
        console.error('PNG Export failed', e);
        alert('Failed to generate PNG image.');
    } finally {
        document.body.removeChild(clone);
        setIsExporting(false);
        setShowExportMenu(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    const element = document.getElementById('resume-preview');
    if (!element) {
        setIsExporting(false);
        return;
    }

    // Create a clone to render at A4 size without scaling artifacts
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.transform = 'scale(1)';
    clone.style.width = '210mm';
    clone.style.minHeight = '297mm';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    // Position off-screen
    clone.style.position = 'fixed';
    clone.style.left = '-10000px';
    clone.style.top = '0';
    clone.style.zIndex = '-1';
    document.body.appendChild(clone);

    try {
        const canvas = await html2canvas(clone, {
            scale: 2, // 2x scale for better text quality
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const imgWidth = 210;
        const pageHeight = 297;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
            position = position - 297;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        pdf.save(`${data.personal.fullName.replace(/\s+/g, '_')}_resume.pdf`);
    } catch (e) {
        console.error('PDF Export failed', e);
        alert('Failed to generate PDF.');
    } finally {
        document.body.removeChild(clone);
        setIsExporting(false);
        setShowExportMenu(false);
    }
  };

  const handleExportDOCX = async () => {
    setIsExporting(true);
    try {
        // --- Helper to build sections based on template ---
        let children: any[] = [];
        
        // --- MODERN & CLASSIC Layout Strategy ---
        if (template === 'modern' || template === 'classic') {
            const isClassic = template === 'classic';
            
            // Header
            children.push(
                new Paragraph({
                    text: data.personal.fullName.toUpperCase(),
                    heading: HeadingLevel.TITLE,
                    alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
                    spacing: { after: 200 }
                }),
                new Paragraph({
                    alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
                    spacing: { after: 400 },
                    children: [
                       new TextRun({ 
                           text: [
                               data.personal.email, 
                               data.personal.phone, 
                               data.personal.location
                           ].filter(Boolean).join(" | "),
                           size: 20
                       }),
                       data.personal.linkedin ? new TextRun({ text: ` | LinkedIn`, size: 20 }) : new TextRun(""),
                       data.personal.website ? new TextRun({ text: ` | Website`, size: 20 }) : new TextRun("")
                    ]
                })
            );

            // Sections
            const sectionHeader = (title: string) => new Paragraph({
                text: title,
                heading: HeadingLevel.HEADING_2,
                border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
                spacing: { before: 200, after: 120 },
                alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT
            });

            if (data.summary) {
                children.push(sectionHeader("PROFESSIONAL SUMMARY"));
                children.push(new Paragraph({ text: data.summary, spacing: { after: 200 } }));
            }

            if (data.experience.length > 0) {
                children.push(sectionHeader("EXPERIENCE"));
                data.experience.forEach(exp => {
                    children.push(
                        new Paragraph({
                            children: [
                                new TextRun({ text: exp.position, bold: true, size: 24 }),
                                new TextRun({ 
                                    text: `\t${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`, 
                                    bold: true,
                                })
                            ],
                            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                            spacing: { before: 120 }
                        }),
                        new Paragraph({
                            children: [new TextRun({ text: exp.company, italics: true })],
                            spacing: { after: 120 }
                        }),
                        new Paragraph({ text: exp.description, spacing: { after: 200 } })
                    );
                });
            }

            if (data.education.length > 0) {
                children.push(sectionHeader("EDUCATION"));
                data.education.forEach(edu => {
                    children.push(
                        new Paragraph({
                            children: [
                                new TextRun({ text: edu.school, bold: true }),
                                new TextRun({ 
                                    text: `\t${edu.startDate} – ${edu.endDate || 'Present'}`, 
                                    bold: true,
                                })
                            ],
                            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                            spacing: { before: 120 }
                        }),
                        new Paragraph({ text: `${edu.degree} in ${edu.field}`, spacing: { after: 200 } })
                    );
                });
            }

            if (data.skills.length > 0) {
                children.push(sectionHeader("SKILLS"));
                children.push(new Paragraph({
                    text: data.skills.map(s => s.name).join(isClassic ? " • " : ", "),
                    alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
                    spacing: { after: 200 }
                }));
            }
        } 
        
        // --- MINIMAL (Sidebar) Layout Strategy ---
        else if (template === 'minimal') {
            // Minimal layout uses a table to simulate the sidebar
            
            // Prepare Sidebar Content
            const sidebarParagraphs = [
                 new Paragraph({ 
                    text: data.personal.fullName.toUpperCase(), 
                    heading: HeadingLevel.HEADING_1, 
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 300 } 
                 }),
                 // Contact
                 new Paragraph({ text: "CONTACT", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                 new Paragraph({ text: data.personal.email || "" }),
                 new Paragraph({ text: data.personal.phone || "" }),
                 new Paragraph({ text: data.personal.location || "" }),
                 new Paragraph({ text: "", spacing: { after: 200 } }),
                 
                 // Skills
                 new Paragraph({ text: "SKILLS", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                 ...data.skills.map(s => new Paragraph({ text: `• ${s.name}` })),
                 new Paragraph({ text: "", spacing: { after: 200 } }),

                 // Education
                 new Paragraph({ text: "EDUCATION", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                 ...data.education.flatMap(edu => [
                     new Paragraph({ children: [new TextRun({ text: edu.school, bold: true })] }),
                     new Paragraph({ text: edu.degree }),
                     new Paragraph({ text: `${edu.startDate} - ${edu.endDate || 'Present'}`, spacing: { after: 100 } })
                 ])
            ];

            // Prepare Main Content
            const mainParagraphs = [];
            
            if (data.summary) {
                mainParagraphs.push(
                    new Paragraph({ text: "PROFILE", heading: HeadingLevel.HEADING_2, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "auto" }}, spacing: { after: 100 } }),
                    new Paragraph({ text: data.summary, spacing: { after: 300 } })
                );
            }

            if (data.experience.length > 0) {
                mainParagraphs.push(
                    new Paragraph({ text: "EXPERIENCE", heading: HeadingLevel.HEADING_2, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "auto" }}, spacing: { after: 100 } })
                );
                data.experience.forEach(exp => {
                    mainParagraphs.push(
                        new Paragraph({
                            children: [
                                new TextRun({ text: exp.position, bold: true, size: 24 }),
                                new TextRun({ text: `  |  ${exp.company}`, italics: true })
                            ],
                            spacing: { before: 100 }
                        }),
                        new Paragraph({ 
                            children: [new TextRun({ 
                                text: `${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`, 
                                color: "666666", 
                                size: 16 
                            })] 
                        }),
                        new Paragraph({ text: exp.description, spacing: { after: 200 } })
                    );
                });
            }

            children.push(
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: [
                        new TableRow({
                            children: [
                                new TableCell({
                                    width: { size: 30, type: WidthType.PERCENTAGE },
                                    shading: { fill: "f1f5f9", type: ShadingType.CLEAR, color: "auto" }, // light slate bg
                                    children: sidebarParagraphs,
                                    margins: { top: 200, bottom: 200, left: 100, right: 100 }
                                }),
                                new TableCell({
                                    width: { size: 70, type: WidthType.PERCENTAGE },
                                    children: mainParagraphs,
                                    margins: { top: 200, bottom: 200, left: 200, right: 100 }
                                })
                            ]
                        })
                    ]
                })
            );
        }

        const doc = new Document({
            sections: [{
                properties: {
                     page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } // 0.5 inch margins
                },
                children: children
            }]
        });

        const blob = await Packer.toBlob(doc);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${data.personal.fullName.replace(/\s+/g, '_')}_resume.docx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (e) {
        console.error("DOCX export failed", e);
        alert("Failed to export DOCX.");
    } finally {
        setIsExporting(false);
        setShowExportMenu(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col h-screen overflow-hidden">
      {/* Top Navbar */}
      <nav className="bg-slate-900 text-white border-b border-slate-800 h-16 flex-none z-50 no-print">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-primary-400 to-primary-600 w-8 h-8 rounded-lg flex items-center justify-center shadow-lg">
              <LayoutTemplate size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">GeminiCV</span>
            <span className="hidden md:inline-flex items-center ml-2 px-2 py-0.5 rounded-full bg-slate-800 text-xs font-medium text-slate-300 border border-slate-700">
               <Sparkles size={10} className="mr-1 text-yellow-400" />
               AI Powered
            </span>
          </div>
          
          <div className="flex items-center gap-3">
             <Button
               variant="secondary"
               className="hidden md:flex bg-emerald-600 hover:bg-emerald-500 text-white border-none"
               onClick={() => setShowAppModal(true)}
               icon={<Download size={16} />}
             >
               Get App
             </Button>

             <input 
               type="file" 
               ref={fileInputRef} 
               className="hidden" 
               accept=".json,.docx" 
               onChange={handleImportFile}
             />
             <Button 
               variant="secondary" 
               className="hidden md:flex bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700"
               onClick={() => fileInputRef.current?.click()}
               icon={<Upload size={16} />}
               isLoading={isImporting}
             >
               Import
             </Button>

             <div className="relative hidden md:block" ref={exportMenuRef}>
                <Button 
                  variant="secondary" 
                  className="bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700"
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  icon={<Download size={16} />}
                  isLoading={isExporting}
                >
                  Export <ChevronDown size={14} className="ml-1 opacity-50" />
                </Button>
                
                {showExportMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                     <button onClick={handleExportHtml} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileType size={14} className="text-orange-500" /> HTML Format
                     </button>
                     <button onClick={handleExportPNG} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <ImageIcon size={14} className="text-purple-500" /> Image (PNG)
                     </button>
                     <button onClick={handleExportPDF} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileText size={14} className="text-red-500" /> PDF Document
                     </button>
                     <button onClick={handleExportDOCX} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <File size={14} className="text-blue-700" /> Word (DOCX)
                     </button>
                     <div className="h-px bg-slate-100 my-1"></div>
                     <button onClick={handleExportJSON} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileJson size={14} className="text-yellow-500" /> JSON Data
                     </button>
                     <button onClick={handleExportMarkdown} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileText size={14} className="text-slate-500" /> Markdown
                     </button>
                  </div>
                )}
             </div>

             <Button 
               variant="primary" 
               className="hidden md:flex bg-primary-600 hover:bg-primary-500 text-white border-none"
               onClick={handlePrint}
               icon={<Printer size={16} />}
             >
               Print PDF
             </Button>
             
             {/* Mobile Tabs Toggle */}
             <div className="flex lg:hidden bg-slate-800 p-1 rounded-lg">
               <button 
                 onClick={() => setActiveTab('editor')}
                 className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'editor' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
               >
                 Editor
               </button>
               <button 
                 onClick={() => setActiveTab('preview')}
                 className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'preview' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
               >
                 Preview
               </button>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area - Split View */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Editor Panel (Left) */}
        <div className={`
          flex-1 bg-white border-r border-slate-200 overflow-y-auto no-print
          ${activeTab === 'editor' ? 'block' : 'hidden'} 
          lg:block lg:w-1/2 xl:w-[45%] 2xl:w-[40%]
        `}>
          <div className="max-w-3xl mx-auto p-6 lg:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Resume Details</h2>
              <p className="text-sm text-slate-500 mt-1">Fill in your information to generate your CV. Use the AI wand ✨ to enhance content.</p>
            </div>
            <Editor 
              data={data} 
              onChange={setData} 
              template={template}
              setTemplate={setTemplate}
            />
          </div>
        </div>

        {/* Preview Panel (Right) */}
        <div 
          ref={previewContainerRef}
          className={`
            flex-1 bg-slate-100/50 overflow-y-auto relative flex justify-center p-8 print-only
            ${activeTab === 'preview' ? 'block' : 'hidden'}
            lg:block lg:flex-1
          `}
        >
          {/* Mobile Floating Buttons */}
          <div className="no-print fixed bottom-6 right-6 lg:hidden z-50 flex flex-col gap-2">
             <Button 
               variant="secondary" 
               className="shadow-xl rounded-full h-12 w-12 p-0 flex items-center justify-center bg-white border border-slate-200 text-slate-700"
               onClick={() => setShowExportMenu(!showExportMenu)}
             >
               <Download size={20} />
             </Button>
             
             {showExportMenu && (
                <div className="absolute bottom-14 right-0 w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 mb-2 animate-in slide-in-from-bottom-5">
                     <button onClick={handleExportHtml} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileType size={14} className="text-orange-500" /> HTML Format
                     </button>
                     <button onClick={handleExportPNG} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <ImageIcon size={14} className="text-purple-500" /> Image (PNG)
                     </button>
                     <button onClick={handleExportPDF} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileText size={14} className="text-red-500" /> PDF Document
                     </button>
                     <button onClick={handleExportDOCX} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <File size={14} className="text-blue-700" /> Word (DOCX)
                     </button>
                     <div className="h-px bg-slate-100 my-1"></div>
                     <button onClick={handleExportJSON} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileJson size={14} className="text-yellow-500" /> JSON Data
                     </button>
                     <button onClick={handleExportMarkdown} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                       <FileText size={14} className="text-slate-500" /> Markdown
                     </button>
                </div>
             )}

             <Button 
               variant="primary" 
               className="shadow-xl rounded-full h-12 w-12 p-0 flex items-center justify-center"
               onClick={handlePrint}
             >
               <Printer size={20} />
             </Button>
          </div>

          {/* This wrapper scales the A4 component to fit the screen */}
          <div className="origin-top transition-transform duration-200 ease-out print:transform-none">
             <Preview id="resume-preview" data={data} template={template} scale={scale} />
          </div>
        </div>
      </main>

      {/* App Download Modal */}
      {showAppModal && <AppDownloadModal onClose={() => setShowAppModal(false)} onInstall={handleInstallApp} />}
    </div>
  );
}