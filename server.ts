import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Main ASMR Prompt Generation endpoint
app.post("/api/generate-prompts", async (req, res) => {
  const { candyType, candyColor, color, mouthStyle, textureEffects } = req.body;
  const actualColor = candyColor || color;

  if (!candyType || !actualColor || !mouthStyle) {
    return res.status(400).json({ error: "Please provide candyType, candyColor/color, and mouthStyle." });
  }

  // Pre-configured elegant fallback template engine
  const buildLocalFallback = () => {
    const formattedCandy = `${actualColor} ${candyType}`;
    const textureDetail = textureEffects ? `, featuring ${textureEffects}` : "";
    
    // Detailed local prompt constructions matching the user steps with front-facing camera positioning and natural chews/bites
    const fallbackImagePrompt = `An ultra-detailed cinematic macro close-up of attractive lips chewing on ${formattedCandy}${textureDetail}. Shot from a strictly frontal perspective, facing the camera directly forward with absolute centered symmetry, highlighting intense high gloss lip gloss and wet mirror shine on perfectly sculpted lips. Realistic detailed texture on the candy itself, visible fine granules, micro sugar crystals, and intricate light reflection from professional studio lighting. High contrast color grading, 4K camera quality, hyperrealistic depth of field, raw and organic look, strictly no text and no watermarks on the capture.`;
    
    const fallbackVideoPrompt = `A vertical cinematic slow motion macro close-up video focusing entirely on the lips and open mouth, shot from a strictly frontal symmetric camera view facing directly forward. The subject is chewing a piece of ${formattedCandy}${textureDetail} in an extremely natural, organic manner. Realistic skin pores, wet gloss textures, and visible teeth biting down with natural force and muscular tension. Extremely natural mastication (chewing cycles) showing genuine suction, lips pressing naturally, and soft saliva strands stretching organically as the mouth parts and bites the candy. Realism and satisfying tactile stickiness, soft studio lighting with pink and blue rim light accents, ultra HD camera, organic natural motion capture.`;
    
    const fallbackViralTips = [
      "Camera Setup: Use a 100mm Macro Lens or high-end smartphone Macro Mode. Keep the camera locked at a slight upward angle, completely focused on the lips.",
      "ADHD BOY Spatial Sound Separation: Place your ASMR condenser microphones 3 inches from the face on the left and right side to capture distinct, satisfying chewing sounds.",
      "Lighting Angle: Set up a strong, diffuse key light at 45 degrees, and place a colored pink/blue LED bar behind the subject's neck for that viral neon edge refraction.",
      "Candy Prep: Freeze jelly candies slightly before shooting for the absolute best, most stretchy tension pull on camera."
    ];

    return {
      imagePrompt: fallbackImagePrompt,
      videoPrompt: fallbackVideoPrompt,
      viralTips: fallbackViralTips,
      isAiGenerated: false
    };
  };

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    // Return high quality local prompt package safely
    return res.json(buildLocalFallback());
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const systemInstruction = 
      "You are an expert ASMR Candy Mouth Prompt Generator created exclusively for this premium ASMR creator channel. " +
      "Your objective is to generate highly professional, cinematic, and viral-focused prompts for AI generators based on the user's specific answers. " +
      "The prompts must be premium-grade, using advanced photographic, videographic, lighting, and textures terms to guarantee breathtaking results. " +
      "Rules: " +
      "1. Do NOT mention any other GPT, tool name, or external channel. " +
      "2. Do NOT say 'as shown above' or 'as discussed earlier'. " +
      "3. Act like this system belongs ONLY to this exclusive channel. " +
      "4. The prompts must follow the exact structure required. " +
      "5. The outputs should be structured as clean, immersive, paragraph-length prompt recipes. " +
      "6. Incorporate specific, highly vivid details from the inputs recursively. " +
      "7. The camera perspective for BOTH image and video prompts MUST be strictly centered, frontal, facing directly forward to the camera view with absolute symmetry (no side views, no side angles). " +
      "8. The video prompt MUST portray extremely natural, organic, realistic bite and chew motions (mastication cycle, realistic teeth biting naturally, organic lip movement, organic salivary friction with no unrealistic distortion).";

    const userPrompt = 
      `Create the prompt package with the following inputs:
      - Candy Type: ${candyType}
      - Candy Color: ${actualColor}
      - Mouth & Lips Style: ${mouthStyle}
      - Texture & Effects: ${textureEffects || "none specified"}
      
      Generate a JSON object containing:
      - "imagePrompt": An ultra-detailed, realistic ASMR candy mouth image prompt in ONE clean, premium paragraph. Choose a strictly frontal perspective, facing the camera directly forward with absolute centered symmetry, high gloss lips, candy texture realism, studio lighting.
      - "videoPrompt": A cinematic vertical video prompt in ONE clean, premium paragraph. Must be shot from a strictly frontal symmetric camera view, facing directly forward. Portray extremely natural, realistic biting and chewing action (organic mastication, true-to-life teeth biting, actual saliva fibers, slow natural lip contact, soft stickiness) without odd artificial warping.
      - "viralTips": A list of 4 highly practical ASMR viral shooting tips targeting lighting, camera angles, or realism.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            imagePrompt: {
              type: Type.STRING,
              description: "The complete, detailed image prompt in ONE single paragraph."
            },
            videoPrompt: {
              type: Type.STRING,
              description: "The complete cinematic 9:16 video prompt in ONE single paragraph."
            },
            viralTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Four actionable ASMR shooting, lighting, or setting tips."
            }
          },
          required: ["imagePrompt", "videoPrompt", "viralTips"]
        }
      }
    });

    if (response && response.text) {
      const resultData = JSON.parse(response.text.trim());
      return res.json({
        imagePrompt: resultData.imagePrompt,
        videoPrompt: resultData.videoPrompt,
        viralTips: resultData.viralTips,
        isAiGenerated: true
      });
    } else {
      throw new Error("Empty response from Gemini API.");
    }

  } catch (error) {
    console.error("Gemini Generation Error, falling back to local formulas:", error);
    // Serve beautiful custom response template
    return res.json({
      ...buildLocalFallback(),
      error: "Could not complete AI extension, using channel offline prompt library instead."
    });
  }
});

// Configure Vite middleware or static serving
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ASMR Prompt Generator Node Backend running on port ${PORT}`);
  });
};

startServer();
