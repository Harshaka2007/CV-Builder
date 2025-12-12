import { GoogleGenAI } from "@google/genai";
import { ResumeData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-2.5-flash';

export const generateSummary = async (resumeData: ResumeData): Promise<string> => {
  const prompt = `
    You are an expert professional resume writer.
    Please write a compelling professional summary (max 3-4 sentences) for a resume based on the following details:
    
    Name: ${resumeData.personal.fullName}
    Current Role: ${resumeData.experience[0]?.position || 'Professional'}
    Key Skills: ${resumeData.skills.map(s => s.name).join(', ')}
    
    The summary should be impactful, professional, and highlight the candidate's strengths. Do not include any introductory text, just the summary.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Error generating summary:", error);
    throw error;
  }
};

export const enhanceDescription = async (text: string, role: string): Promise<string> => {
  const prompt = `
    You are an expert professional resume writer.
    Rewrite and improve the following job description bullet points to be more impactful, using action verbs and professional tone.
    The role is: ${role}.
    
    Original Text:
    ${text}
    
    Return only the improved text formatted as bullet points (using • or -). Do not include any conversational filler.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Error enhancing description:", error);
    throw error;
  }
};

export const suggestSkills = async (role: string, currentDescription: string): Promise<string[]> => {
  const prompt = `
    Based on the job title "${role}" and the following job description:
    "${currentDescription.substring(0, 500)}..."
    
    Suggest a list of 5-8 relevant technical and soft skills that would be valuable for this professional.
    Return the result as a strictly comma-separated list of skills (e.g. "React, Team Leadership, Agile").
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    const text = response.text || "";
    return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Error suggesting skills:", error);
    return [];
  }
};

export const parseResumeFromText = async (text: string): Promise<Partial<ResumeData>> => {
  const prompt = `
    You are a data extraction AI. Extract resume information from the following text and return it as a valid JSON object matching the structure below.
    
    Text to extract:
    """
    ${text.substring(0, 15000)}
    """

    Required JSON Structure:
    {
      "personal": {
        "fullName": "string",
        "email": "string",
        "phone": "string",
        "location": "string",
        "website": "string",
        "linkedin": "string",
        "github": "string"
      },
      "summary": "string",
      "experience": [
        {
          "company": "string",
          "position": "string",
          "startDate": "YYYY-MM",
          "endDate": "YYYY-MM",
          "current": boolean,
          "description": "string"
        }
      ],
      "education": [
        {
          "school": "string",
          "degree": "string",
          "field": "string",
          "startDate": "YYYY-MM",
          "endDate": "YYYY-MM",
          "current": boolean
        }
      ],
      "skills": [
        {
          "name": "string",
          "level": "Expert" | "Intermediate" | "Beginner"
        }
      ]
    }

    Rules:
    - If a field is not found, use an empty string "" or empty array [].
    - For dates, attempt to format as YYYY-MM. If unknown, leave empty.
    - Return ONLY the JSON object. No markdown code blocks.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const jsonText = response.text?.trim() || "{}";
    // Sanitize if markdown block is present despite instructions
    const cleanJson = jsonText.replace(/^```json/, '').replace(/```$/, '');
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Error parsing resume:", error);
    throw error;
  }
};