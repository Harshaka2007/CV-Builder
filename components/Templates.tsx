import React from 'react';
import { ResumeData } from '../types';
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from 'lucide-react';

interface TemplateProps {
  data: ResumeData;
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr + "-01");
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

// --- Modern Template (Original) ---
export const ModernTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div className="p-10 min-h-[297mm] flex flex-col text-slate-800 bg-white">
      <header className="border-b-2 border-slate-900 pb-6 mb-6 flex justify-between items-start break-inside-avoid">
        <div className="flex-1">
          <h1 className="text-4xl font-bold uppercase tracking-tight text-slate-900 mb-2">{data.personal.fullName}</h1>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600 mt-3">
             {data.personal.email && <div className="flex items-center gap-1.5"><Mail size={14} /><span>{data.personal.email}</span></div>}
             {data.personal.phone && <div className="flex items-center gap-1.5"><Phone size={14} /><span>{data.personal.phone}</span></div>}
             {data.personal.location && <div className="flex items-center gap-1.5"><MapPin size={14} /><span>{data.personal.location}</span></div>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600 mt-2">
            {data.personal.website && <div className="flex items-center gap-1.5"><Globe size={14} /><a href={`https://${data.personal.website}`}>{data.personal.website}</a></div>}
            {data.personal.linkedin && <div className="flex items-center gap-1.5"><Linkedin size={14} /><span>{data.personal.linkedin.replace(/^https?:\/\//, '')}</span></div>}
            {data.personal.github && <div className="flex items-center gap-1.5"><Github size={14} /><span>{data.personal.github.replace(/^https?:\/\//, '')}</span></div>}
          </div>
        </div>
        {data.personal.profileImage && (
          <img src={data.personal.profileImage} alt={data.personal.fullName} className="w-24 h-24 rounded-lg object-cover border border-slate-200 ml-4 shadow-sm" />
        )}
      </header>

      {data.summary && (
        <section className="mb-6 break-inside-avoid">
          <h2 className="text-lg font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">Professional Summary</h2>
          <p className="text-sm leading-relaxed text-slate-700 text-justify">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-4">Experience</h2>
          <div className="space-y-5">
            {data.experience.map((exp) => (
              <div key={exp.id} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-slate-800">{exp.position}</h3>
                  <span className="text-xs text-slate-500 font-medium whitespace-nowrap">{formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}</span>
                </div>
                <div className="text-sm font-semibold text-slate-600 mb-2">{exp.company}</div>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap pl-1">{exp.description}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-4">Education</h2>
          <div className="space-y-4">
            {data.education.map((edu) => (
              <div key={edu.id} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                   <h3 className="font-bold text-slate-800">{edu.school}</h3>
                   <span className="text-xs text-slate-500 font-medium whitespace-nowrap">{formatDate(edu.startDate)} – {edu.endDate ? formatDate(edu.endDate) : 'Present'}</span>
                </div>
                <div className="text-sm text-slate-700"><span className="font-semibold">{edu.degree}</span> in {edu.field}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section className="break-inside-avoid">
          <h2 className="text-lg font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">Skills</h2>
          <div className="flex flex-wrap gap-x-2 gap-y-1">
            {data.skills.map((skill, index) => (
              <span key={skill.id} className="text-sm text-slate-700">{skill.name}{index < data.skills.length - 1 ? ' • ' : ''}</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

// --- Classic Template ---
export const ClassicTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div className="p-12 min-h-[297mm] flex flex-col text-gray-900 font-serif bg-white">
      <header className="text-center border-b-2 border-gray-800 pb-6 mb-6 break-inside-avoid">
        {data.personal.profileImage && (
          <img src={data.personal.profileImage} alt={data.personal.fullName} className="w-24 h-24 rounded-full object-cover border-2 border-gray-200 mx-auto mb-4" />
        )}
        <h1 className="text-3xl font-bold uppercase tracking-widest mb-3">{data.personal.fullName}</h1>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-gray-600">
           {data.personal.email && <span>{data.personal.email}</span>}
           {data.personal.phone && <span>• {data.personal.phone}</span>}
           {data.personal.location && <span>• {data.personal.location}</span>}
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-gray-600 mt-1">
          {data.personal.linkedin && <a href={`https://${data.personal.linkedin}`} className="hover:underline">LinkedIn</a>}
          {data.personal.website && <a href={`https://${data.personal.website}`} className="hover:underline">Website</a>}
          {data.personal.github && <a href={`https://${data.personal.github}`} className="hover:underline">GitHub</a>}
        </div>
      </header>

      {data.summary && (
        <section className="mb-6 break-inside-avoid">
          <h2 className="text-sm font-bold uppercase text-center border-b border-gray-300 pb-1 mb-3 tracking-widest">Professional Profile</h2>
          <p className="text-sm leading-relaxed text-justify">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase text-center border-b border-gray-300 pb-1 mb-4 tracking-widest">Work History</h2>
          <div className="space-y-6">
            {data.experience.map((exp) => (
              <div key={exp.id} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-gray-800">{exp.company}</h3>
                  <span className="text-sm italic text-gray-600">{formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}</span>
                </div>
                <div className="text-sm font-semibold text-gray-700 mb-2 italic">{exp.position}</div>
                <div className="text-sm leading-relaxed whitespace-pre-wrap pl-1">{exp.description}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase text-center border-b border-gray-300 pb-1 mb-4 tracking-widest">Education</h2>
          {data.education.map((edu) => (
            <div key={edu.id} className="mb-2 text-center break-inside-avoid">
               <h3 className="font-bold text-gray-800">{edu.school}</h3>
               <div className="text-sm text-gray-700">{edu.degree} in {edu.field}</div>
               <div className="text-xs text-gray-500">{formatDate(edu.startDate)} – {edu.endDate ? formatDate(edu.endDate) : 'Present'}</div>
            </div>
          ))}
        </section>
      )}

       {data.skills.length > 0 && (
        <section className="break-inside-avoid">
          <h2 className="text-sm font-bold uppercase text-center border-b border-gray-300 pb-1 mb-3 tracking-widest">Skills</h2>
          <p className="text-sm text-center leading-relaxed">
            {data.skills.map(s => s.name).join(' • ')}
          </p>
        </section>
      )}
    </div>
  );
};

// --- Minimal Template (Sidebar) ---
export const MinimalTemplate: React.FC<TemplateProps> = ({ data }) => {
  return (
    <div 
      className="min-h-[297mm] flex flex-row bg-white"
      style={{
        // Use a hard-stop gradient to simulate the sidebar background. 
        // This ensures the "sidebar" visual extends to the bottom of the page even if the content is longer than the sidebar.
        background: 'linear-gradient(90deg, #0f172a 0%, #0f172a 32%, #ffffff 32%, #ffffff 100%)',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact'
      }}
    >
      {/* Sidebar */}
      <div className="w-[32%] text-white p-6 pt-10 flex flex-col h-full">
        <div className="flex flex-col items-center mb-8 break-inside-avoid">
          {data.personal.profileImage ? (
            <img src={data.personal.profileImage} alt={data.personal.fullName} className="w-32 h-32 rounded-full object-cover border-4 border-slate-700 mb-4" />
          ) : (
             <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center text-3xl font-bold mb-4">
               {data.personal.fullName.charAt(0)}
             </div>
          )}
          <h1 className="text-xl font-bold uppercase text-center tracking-wider leading-snug">{data.personal.fullName}</h1>
          <p className="text-xs text-slate-400 mt-2 text-center uppercase tracking-widest">{data.experience[0]?.position || 'Professional'}</p>
        </div>

        <div className="space-y-6 text-sm">
          <div className="space-y-3 break-inside-avoid">
             <div className="uppercase text-xs font-bold text-slate-500 tracking-widest border-b border-slate-800 pb-1">Contact</div>
             {data.personal.email && <div className="break-all text-slate-300 font-light">{data.personal.email}</div>}
             {data.personal.phone && <div className="text-slate-300 font-light">{data.personal.phone}</div>}
             {data.personal.location && <div className="text-slate-300 font-light">{data.personal.location}</div>}
             {data.personal.website && <div className="break-all text-slate-300 font-light">{data.personal.website}</div>}
          </div>

          {data.education.length > 0 && (
             <div className="space-y-3 break-inside-avoid">
                <div className="uppercase text-xs font-bold text-slate-500 tracking-widest border-b border-slate-800 pb-1">Education</div>
                {data.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="font-bold text-slate-200">{edu.school}</div>
                    <div className="text-slate-400 text-xs">{edu.degree}</div>
                    <div className="text-slate-500 text-[10px] mt-0.5">{edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}</div>
                  </div>
                ))}
             </div>
          )}

          {data.skills.length > 0 && (
             <div className="space-y-3 break-inside-avoid">
                <div className="uppercase text-xs font-bold text-slate-500 tracking-widest border-b border-slate-800 pb-1">Skills</div>
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill) => (
                    <span key={skill.id} className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs">{skill.name}</span>
                  ))}
                </div>
             </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 pt-12 text-slate-800">
        {data.summary && (
          <div className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-slate-100 pb-2 mb-4">Profile</h2>
            <p className="text-sm leading-relaxed text-slate-600">{data.summary}</p>
          </div>
        )}

        {data.experience.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-slate-900 border-b-2 border-slate-100 pb-2 mb-6">Experience</h2>
            <div className="space-y-8">
              {data.experience.map((exp) => (
                <div key={exp.id} className="relative pl-6 border-l-2 border-slate-200 break-inside-avoid">
                  <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-2 border-slate-300"></div>
                  <div className="flex justify-between items-baseline mb-1">
                     <h3 className="font-bold text-slate-900 text-lg">{exp.position}</h3>
                     <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">{formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}</span>
                  </div>
                  <div className="text-primary-600 font-medium mb-3">{exp.company}</div>
                  <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{exp.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};