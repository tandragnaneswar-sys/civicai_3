import { GoogleGenerativeAI } from "@google/generative-ai";
import vision from "@google-cloud/vision";
import * as dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const visionClient = new vision.ImageAnnotatorClient();

export const analyzeImageOCR = async (imageBuffer: Buffer): Promise<string> => {
  try {
    const [result] = await visionClient.documentTextDetection(imageBuffer);
    const fullTextAnnotation = result.fullTextAnnotation;
    return fullTextAnnotation ? fullTextAnnotation.text || "" : "";
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("Failed to extract text from image.");
  }
};

export const classifyIssueWithGemini = async (text: string) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
      You are an AI assistant analyzing community issue reports.
      Given the following raw text report, extract structured data.
      
      Raw Text:
      "${text}"
      
      Respond ONLY with a valid JSON object matching this schema:
      {
        "category": "water|health|education|food|safety|infrastructure|other",
        "urgency_score": <number 1-10>,
        "urgency_label": "critical|high|medium|low",
        "location_hint": <string or null>,
        "key_entities": <array of strings>,
        "summary": <string max 2 sentences>,
        "confidence": <number 0.0-1.0>
      }
    `;
    
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    // Clean up potential markdown formatting from Gemini response
    const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Gemini Classification Error:", error);
    throw new Error("Failed to classify issue with Gemini.");
  }
};
