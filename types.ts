export interface PersonalDetails {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  profileImage?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface ResumeData {
  personal: PersonalDetails;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
}

export type TemplateId = 'modern' | 'classic' | 'minimal';

export const INITIAL_RESUME_DATA: ResumeData = {
  personal: {
    fullName: "Alex Taylor",
    email: "alex.taylor@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "alextaylor.dev",
    linkedin: "linkedin.com/in/alextaylor",
    github: "github.com/alextaylor"
  },
  summary: "Results-oriented Software Engineer with 5+ years of experience in full-stack development. Passionate about building scalable web applications and leveraging AI technologies to solve complex problems.",
  experience: [
    {
      id: "1",
      company: "TechNova Solutions",
      position: "Senior Frontend Engineer",
      startDate: "2021-03",
      endDate: "",
      current: true,
      description: "• Led the migration of a legacy monolithic application to a micro-frontend architecture using React and TypeScript.\n• Improved site performance by 40% through code splitting and lazy loading strategies.\n• Mentored 3 junior developers and conducted code reviews to ensure high-quality standards."
    },
    {
      id: "2",
      company: "Creative Pulse Agency",
      position: "Web Developer",
      startDate: "2018-06",
      endDate: "2021-02",
      current: false,
      description: "• Developed responsive websites for diverse clients using HTML5, CSS3, and JavaScript.\n• Collaborated with designers to implement pixel-perfect UIs from Figma prototypes.\n• Integrated third-party APIs for payment processing and social media feeds."
    }
  ],
  education: [
    {
      id: "1",
      school: "University of California, Berkeley",
      degree: "Bachelor of Science",
      field: "Computer Science",
      startDate: "2014-09",
      endDate: "2018-05",
      current: false
    }
  ],
  skills: [
    { id: "1", name: "React", level: "Expert" },
    { id: "2", name: "TypeScript", level: "Expert" },
    { id: "3", name: "Node.js", level: "Intermediate" },
    { id: "4", name: "Tailwind CSS", level: "Expert" },
    { id: "5", name: "GraphQL", level: "Intermediate" }
  ]
};