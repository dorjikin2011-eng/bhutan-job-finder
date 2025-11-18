import { GoogleGenAI, GenerateContentResponse, GroundingChunk } from "@google/genai";
import { Job } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const PROMPT = `
Find the latest job vacancies available right now in Thimphu, Bhutan. 
Respond with ONLY a valid JSON array of objects. Do not include any text, markdown, or commentary before or after the JSON array.
Each object must represent a unique job and have the following keys: "title", "company", "description", and "postedDate".
Ensure the "description" is a detailed description of the role, including key responsibilities and qualifications.
The "postedDate" should be a string representing when the job was posted (e.g., "Posted 2 days ago", "2024-07-29").
Example format:
[
  {
    "title": "Software Engineer",
    "company": "TechCorp Bhutan",
    "description": "We are seeking a skilled Software Engineer to develop and maintain our web applications. Responsibilities include collaborating with cross-functional teams to define, design, and ship new features. Requires 3+ years of experience with React, Node.js, and MongoDB.",
    "postedDate": "Posted 1 day ago"
  },
  {
    "title": "Accountant",
    "company": "Finance Solutions Ltd.",
    "description": "Responsible for managing all financial records, preparing monthly and annual reports, and ensuring compliance with financial regulations. A Bachelor's degree in Accounting or Finance and proficiency in accounting software is required.",
    "postedDate": "2024-07-28"
  }
]
`;

export const fetchJobsFromGemini = async (): Promise<{ jobs: Job[], sources: GroundingChunk[] }> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: PROMPT,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.2,
      },
    });

    const rawText = response.text.trim();
    let parsedJobs: Omit<Job, 'id' | 'isNew'>[] = [];
    
    try {
      // Clean potential markdown fences
      const cleanJsonString = rawText.replace(/^```json\n/, '').replace(/\n```$/, '');
      parsedJobs = JSON.parse(cleanJsonString);
    } catch (parseError) {
      console.error("Failed to parse Gemini response as JSON:", parseError);
      console.error("Raw response text:", rawText);
      // Fallback to empty array if parsing fails
      parsedJobs = [];
    }

    const jobs: Job[] = parsedJobs.map((job, index) => ({
      ...job,
      id: `${job.title}-${job.company}-${index}`, // Create a semi-unique ID
    }));

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

    return { jobs, sources };
  } catch (error) {
    console.error("Error fetching jobs from Gemini:", error);
    throw new Error("Failed to fetch job listings. Please check your connection or API key.");
  }
};

export const getJobChatResponse = async (job: Job, question: string): Promise<string> => {
  try {
    const chatPrompt = `
      You are a helpful recruitment assistant for the company "${job.company}".
      You are answering questions about the following job position:
      
      Job Title: ${job.title}
      Company: ${job.company}
      Description: ${job.description}
      
      A candidate has asked the following question: "${question}"
      
      Please provide a concise, helpful, and friendly answer based ONLY on the job details provided above.
      Do not make up information you don't have. If you cannot answer based on the provided details, say so politely.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: chatPrompt,
      config: {
        temperature: 0.5,
      },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error fetching chat response from Gemini:", error);
    throw new Error("Sorry, I'm having trouble connecting right now. Please try again later.");
  }
};