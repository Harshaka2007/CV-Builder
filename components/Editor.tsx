import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Wand2, Upload, X } from 'lucide-react';
import { ResumeData, Experience, Education, Skill, TemplateId } from '../types';
import { Input, TextArea, Button, Card } from './UIComponents';
import * as GeminiService from '../services/gemini';

interface EditorProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  template: TemplateId;
  setTemplate: (id: TemplateId) => void;
}

export const Editor: React.FC<EditorProps> = ({ data, onChange, template, setTemplate }) => {
  const [activeSection, setActiveSection] = useState<string | null>('personal');
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const updatePersonal = (field: keyof typeof data.personal, value: string) => {
    onChange({
      ...data,
      personal: { ...data.personal, [field]: value }
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updatePersonal('profileImage', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    updatePersonal('profileImage', '');
  };

  const handleGenerateSummary = async () => {
    setLoadingMap(p => ({ ...p, summary: true }));
    try {
      const summary = await GeminiService.generateSummary(data);
      onChange({ ...data, summary });
    } catch (e) {
      alert("Failed to generate summary. Please check your API key.");
    } finally {
      setLoadingMap(p => ({ ...p, summary: false }));
    }
  };

  // --- Experience Handlers ---
  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    onChange({ ...data, experience: [newExp, ...data.experience] });
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    onChange({
      ...data,
      experience: data.experience.map(e => e.id === id ? { ...e, [field]: value } : e)
    });
  };

  const removeExperience = (id: string) => {
    onChange({
      ...data,
      experience: data.experience.filter(e => e.id !== id)
    });
  };

  const enhanceExpDescription = async (id: string) => {
    const exp = data.experience.find(e => e.id === id);
    if (!exp) return;
    setLoadingMap(p => ({ ...p, [`exp-${id}`]: true }));
    try {
      const enhanced = await GeminiService.enhanceDescription(exp.description, exp.position);
      updateExperience(id, 'description', enhanced);
    } catch (e) {
      alert("Enhancement failed.");
    } finally {
      setLoadingMap(p => ({ ...p, [`exp-${id}`]: false }));
    }
  };

  // --- Education Handlers ---
  const addEducation = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      school: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      current: false
    };
    onChange({ ...data, education: [newEdu, ...data.education] });
  };

  const updateEducation = (id: string, field: keyof Education, value: any) => {
    onChange({
      ...data,
      education: data.education.map(e => e.id === id ? { ...e, [field]: value } : e)
    });
  };

  const removeEducation = (id: string) => {
    onChange({
      ...data,
      education: data.education.filter(e => e.id !== id)
    });
  };

  // --- Skills Handlers ---
  const addSkill = (name: string = '') => {
    const newSkill: Skill = { id: Date.now().toString() + Math.random(), name, level: 'Intermediate' };
    onChange({ ...data, skills: [...data.skills, newSkill] });
  };

  const updateSkill = (id: string, field: keyof Skill, value: string) => {
    onChange({
      ...data,
      skills: data.skills.map(s => s.id === id ? { ...s, [field]: value } : s)
    });
  };

  const removeSkill = (id: string) => {
    onChange({ ...data, skills: data.skills.filter(s => s.id !== id) });
  };

  const suggestSkillsAI = async () => {
    const role = data.experience[0]?.position;
    const desc = data.experience[0]?.description;
    if (!role) {
      alert("Please add an experience position first to get suggestions.");
      return;
    }
    setLoadingMap(p => ({ ...p, skills: true }));
    try {
      const suggestions = await GeminiService.suggestSkills(role, desc || '');
      const newSkills = suggestions.map(name => ({
        id: Date.now().toString() + Math.random(),
        name,
        level: 'Intermediate' as const
      }));
      const existingNames = new Set(data.skills.map(s => s.name.toLowerCase()));
      const filteredNew = newSkills.filter(s => !existingNames.has(s.name.toLowerCase()));
      
      onChange({ ...data, skills: [...data.skills, ...filteredNew] });
    } catch (e) {
      alert("Could not suggest skills.");
    } finally {
      setLoadingMap(p => ({ ...p, skills: false }));
    }
  };

  return (
    <div className="space-y-4 pb-20">
      
      {/* Template Selector */}
      <Card>
        <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-lg">
          <h3 className="font-semibold text-slate-800">Choose Template</h3>
        </div>
        <div className="p-4 grid grid-cols-3 gap-3">
          {(['modern', 'classic', 'minimal'] as TemplateId[]).map((t) => (
             <button
               key={t}
               onClick={() => setTemplate(t)}
               className={`
                 relative rounded-lg border-2 p-2 h-20 flex flex-col items-center justify-center transition-all
                 ${template === t 
                    ? 'border-primary-500 bg-primary-50 text-primary-700' 
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600'}
               `}
             >
               <span className="capitalize font-medium text-sm">{t}</span>
               {template === t && <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary-500"></div>}
             </button>
          ))}
        </div>
      </Card>

      {/* Personal Details */}
      <Card>
        <div 
          className="p-4 flex justify-between items-center cursor-pointer bg-slate-50 border-b border-slate-100 rounded-t-lg"
          onClick={() => toggleSection('personal')}
        >
          <h3 className="font-semibold text-slate-800">Personal Details</h3>
          {activeSection === 'personal' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
        
        {activeSection === 'personal' && (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Image Upload */}
            <div className="md:col-span-2 flex items-center gap-4 p-3 border border-dashed border-slate-300 rounded-lg bg-slate-50/50">
               <div className="relative shrink-0">
                 {data.personal.profileImage ? (
                   <>
                     <img src={data.personal.profileImage} alt="Profile" className="w-16 h-16 rounded-full object-cover border border-slate-200" />
                     <button 
                       onClick={removeImage}
                       className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow border border-slate-200 hover:text-red-500"
                     >
                       <X size={14} />
                     </button>
                   </>
                 ) : (
                   <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center text-slate-400">
                     <Upload size={24} />
                   </div>
                 )}
               </div>
               <div className="flex-1">
                 <label className="block text-sm font-medium text-slate-700 mb-1">Profile Photo (Optional)</label>
                 <input 
                   type="file" 
                   accept="image/*" 
                   onChange={handleImageUpload} 
                   className="block w-full text-sm text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer"
                 />
                 <p className="text-[10px] text-slate-500 mt-1">Recommended: Square JPG/PNG, max 2MB.</p>
               </div>
            </div>

            <Input label="Full Name" value={data.personal.fullName} onChange={e => updatePersonal('fullName', e.target.value)} />
            <Input label="Email" value={data.personal.email} onChange={e => updatePersonal('email', e.target.value)} />
            <Input label="Phone" value={data.personal.phone} onChange={e => updatePersonal('phone', e.target.value)} />
            <Input label="Location" value={data.personal.location} onChange={e => updatePersonal('location', e.target.value)} />
            <Input label="Website" value={data.personal.website} onChange={e => updatePersonal('website', e.target.value)} />
            <Input label="LinkedIn" value={data.personal.linkedin} onChange={e => updatePersonal('linkedin', e.target.value)} />
            <Input label="GitHub" className="md:col-span-2" value={data.personal.github} onChange={e => updatePersonal('github', e.target.value)} />
          </div>
        )}
      </Card>

      {/* Professional Summary */}
      <Card>
        <div 
          className="p-4 flex justify-between items-center cursor-pointer bg-slate-50 border-b border-slate-100 rounded-t-lg"
          onClick={() => toggleSection('summary')}
        >
          <h3 className="font-semibold text-slate-800">Professional Summary</h3>
          {activeSection === 'summary' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
        
        {activeSection === 'summary' && (
          <div className="p-4 space-y-3">
             <div className="flex justify-end">
               <Button 
                 variant="ghost" 
                 size="sm" 
                 onClick={handleGenerateSummary} 
                 isLoading={loadingMap['summary']}
                 icon={<Wand2 size={14} />}
                 className="text-xs h-8 text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100"
               >
                 Generate with AI
               </Button>
             </div>
            <TextArea 
              rows={5} 
              placeholder="Write a brief summary of your career..."
              value={data.summary}
              onChange={e => onChange({ ...data, summary: e.target.value })}
            />
          </div>
        )}
      </Card>

      {/* Experience */}
      <Card>
        <div 
          className="p-4 flex justify-between items-center cursor-pointer bg-slate-50 border-b border-slate-100 rounded-t-lg"
          onClick={() => toggleSection('experience')}
        >
          <h3 className="font-semibold text-slate-800">Experience</h3>
          {activeSection === 'experience' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
        
        {activeSection === 'experience' && (
          <div className="p-4 space-y-6">
            {data.experience.map((exp, index) => (
              <div key={exp.id} className="relative border-l-2 border-slate-200 pl-4 pb-6 last:pb-0">
                <div className="absolute -left-[21px] top-0 bg-slate-50 border border-slate-300 rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-[10px] text-slate-500 font-bold">
                  {index + 1}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <Input label="Company" value={exp.company} onChange={e => updateExperience(exp.id, 'company', e.target.value)} />
                  <Input label="Position" value={exp.position} onChange={e => updateExperience(exp.id, 'position', e.target.value)} />
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Start Date" type="month" value={exp.startDate} onChange={e => updateExperience(exp.id, 'startDate', e.target.value)} />
                    <Input label="End Date" type="month" value={exp.endDate} disabled={exp.current} onChange={e => updateExperience(exp.id, 'endDate', e.target.value)} />
                  </div>
                  <div className="flex items-center pt-6">
                     <label className="flex items-center text-sm text-slate-700 cursor-pointer">
                       <input 
                         type="checkbox" 
                         checked={exp.current} 
                         onChange={e => updateExperience(exp.id, 'current', e.target.checked)} 
                         className="mr-2 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                       />
                       Current Role
                     </label>
                  </div>
                </div>
                <TextArea 
                  label="Description" 
                  rows={4}
                  value={exp.description} 
                  onChange={e => updateExperience(exp.id, 'description', e.target.value)}
                  onEnhance={() => enhanceExpDescription(exp.id)}
                  isEnhancing={loadingMap[`exp-${exp.id}`]}
                  placeholder="• Accomplished X by doing Y..."
                />
                <Button variant="ghost" className="mt-2 text-red-500 hover:text-red-600 hover:bg-red-50 px-2 h-8 text-xs" onClick={() => removeExperience(exp.id)}>
                  <Trash2 size={14} className="mr-1"/> Remove Position
                </Button>
              </div>
            ))}
            <Button variant="outline" onClick={addExperience} className="w-full border-dashed" icon={<Plus size={16} />}>
              Add Experience
            </Button>
          </div>
        )}
      </Card>

      {/* Education */}
      <Card>
        <div 
          className="p-4 flex justify-between items-center cursor-pointer bg-slate-50 border-b border-slate-100 rounded-t-lg"
          onClick={() => toggleSection('education')}
        >
          <h3 className="font-semibold text-slate-800">Education</h3>
          {activeSection === 'education' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
        
        {activeSection === 'education' && (
          <div className="p-4 space-y-6">
            {data.education.map((edu, index) => (
              <div key={edu.id} className="relative border-l-2 border-slate-200 pl-4 pb-6 last:pb-0">
                 <div className="absolute -left-[21px] top-0 bg-slate-50 border border-slate-300 rounded-full w-4 h-4 flex items-center justify-center"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <Input label="School/University" value={edu.school} onChange={e => updateEducation(edu.id, 'school', e.target.value)} />
                  <Input label="Degree" value={edu.degree} onChange={e => updateEducation(edu.id, 'degree', e.target.value)} />
                  <Input label="Field of Study" value={edu.field} onChange={e => updateEducation(edu.id, 'field', e.target.value)} />
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Start Date" type="month" value={edu.startDate} onChange={e => updateEducation(edu.id, 'startDate', e.target.value)} />
                    <Input label="End Date" type="month" value={edu.endDate} onChange={e => updateEducation(edu.id, 'endDate', e.target.value)} />
                  </div>
                </div>
                <Button variant="ghost" className="mt-2 text-red-500 hover:text-red-600 hover:bg-red-50 px-2 h-8 text-xs" onClick={() => removeEducation(edu.id)}>
                  <Trash2 size={14} className="mr-1"/> Remove Education
                </Button>
              </div>
            ))}
            <Button variant="outline" onClick={addEducation} className="w-full border-dashed" icon={<Plus size={16} />}>
              Add Education
            </Button>
          </div>
        )}
      </Card>

      {/* Skills */}
      <Card>
        <div 
          className="p-4 flex justify-between items-center cursor-pointer bg-slate-50 border-b border-slate-100 rounded-t-lg"
          onClick={() => toggleSection('skills')}
        >
          <h3 className="font-semibold text-slate-800">Skills</h3>
          {activeSection === 'skills' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
        
        {activeSection === 'skills' && (
          <div className="p-4">
             <div className="flex justify-end mb-3">
               <Button 
                 variant="ghost" 
                 size="sm" 
                 onClick={suggestSkillsAI} 
                 isLoading={loadingMap['skills']}
                 icon={<Wand2 size={14} />}
                 className="text-xs h-8 text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
               >
                 Suggest Skills
               </Button>
             </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {data.skills.map((skill) => (
                <div key={skill.id} className="group flex items-center bg-slate-100 border border-slate-200 rounded-full pl-3 pr-1 py-1 text-sm">
                  <span className="mr-2">{skill.name}</span>
                  <button 
                    onClick={() => removeSkill(skill.id)} 
                    className="p-1 rounded-full text-slate-400 hover:text-red-500 hover:bg-slate-200 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
               <Input 
                 placeholder="Add a skill..." 
                 onKeyDown={(e) => {
                   if (e.key === 'Enter') {
                     addSkill(e.currentTarget.value);
                     e.currentTarget.value = '';
                   }
                 }} 
               />
               <Button onClick={(e) => {
                 const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                 if(input.value) {
                   addSkill(input.value);
                   input.value = '';
                 }
               }} variant="secondary" icon={<Plus size={16} />}>Add</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
