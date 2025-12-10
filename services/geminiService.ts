import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

// Removed conflicting global declaration and using type assertion on window instead

export const checkApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    return await win.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptForApiKey = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.openSelectKey) {
    await win.aistudio.openSelectKey();
  } else {
    console.error("AI Studio environment not detected");
  }
};

export const generateVideo = async (
  prompt: string,
  aspectRatio: AspectRatio,
  onProgress: (msg: string) => void
): Promise<string> => {
  // Always create a new instance to ensure we have the latest selected key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  onProgress("Initializing video generation...");

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: aspectRatio
      }
    });

    onProgress("Video is being generated. This may take a minute...");

    while (!operation.done) {
      // Poll every 5 seconds
      await new Promise(resolve => setTimeout(resolve, 5000));
      // Fix: Cast argument to any to resolve type mismatch error reported by TS
      operation = await ai.operations.getVideosOperation({ operation: operation } as any);
      onProgress("Still processing... Veo is creating your video...");
    }

    if (operation.error) {
        throw new Error(operation.error.message || "Unknown generation error");
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!downloadLink) {
      throw new Error("No video URI returned from the operation.");
    }

    onProgress("Generation complete. Downloading video...");

    // Fetch the actual video content using the API key
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    
    if (!videoResponse.ok) {
        throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const videoBlob = await videoResponse.blob();
    const localVideoUrl = URL.createObjectURL(videoBlob);
    
    return localVideoUrl;

  } catch (error: any) {
    console.error("Video generation failed:", error);
    // Handle the specific "Requested entity was not found" error which implies API key issues
    if (error.message && error.message.includes("Requested entity was not found")) {
         throw new Error("API Key session expired or invalid. Please select your key again.");
    }
    throw error;
  }
};