import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  MessageSquare,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  Tv,
  Camera,
  Layers,
  Flame,
  CheckCircle,
  Lightbulb,
  CornerDownLeft,
  ChevronRight,
  Bookmark,
  Share2,
  Trash2,
  Play,
  Sliders,
  X,
  Plus,
  Send,
  Sparkle
} from "lucide-react";

// Types for our prompt package
interface PromptPackage {
  imagePrompt: string;
  videoPrompt: string;
  viralTips: string[];
  isAiGenerated: boolean;
}

// Type for chat message
interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: Date;
}

// Preset library options categorized by the step
const PRESETS = {
  candyType: ["Jelly Candy", "Mochi Candy", "Bubblegum", "Syrup Candy", "Popping Candy", "Gummy Bear"],
  color: ["Neon Pink", "Glossy Cherry Red", "Electric Turquoise Blue", "Translucent Peach", "Sunset Gradient", "Poison Lime Green"],
  mouthStyle: ["High Glass Glossy Lips", "Mirrored Shine Wet Lips", "Slightly Open Chewing Mouth", "Slow Soft Biting Pose", "Tactile Lips Chewing", "Crushed Candy Smile"],
  textures: ["Jelly Stretch Pull", "Viscous Syrup Slow Drip", "Sparkling Sugar Crust", "Fizzy Popping Caviar", "Sticky Honey Webbing", "Smooth Gummy Squeeze"]
};

// Ready-made iconic ASMR prompt packages for instant inspiration/presets
const READY_MADE_CONCEPTS = [
  {
    title: "Sakura Jelly Stretch",
    candyType: "Jelly Candy",
    color: "Sakura Blossom Pink",
    mouthStyle: "High Glass Glossy Lips",
    textureEffects: "Jelly Stretch Pull",
    imagePrompt: "An ultra-detailed, realistic ASMR candy mouth macro close-up, shot from a strictly frontal perspective, facing the camera directly forward with absolute centered symmetry. Features a pair of highly symmetric, extremely glossy plump lips with deep wet mirror sliver shine. The lips are pulling apart to stretch a piece of elastic translucent blush-rose pink sakura jelly candy. Every single light reflection on the wet lip gloss is sharply detailed. Studio macro photography lighting, professional softbox illumination, crystal clear skin texture with organic pores, 4K resolution, strictly no watermarks, no text.",
    videoPrompt: "A cinematic ASMR video prompt in a vertical 9:16 format with high-retention visual satisfaction, filmed from a strictly frontal perspective facing the camera directly forward with absolute centered symmetry. Extreme slow motion video showing high-gloss wet-shine lips slowly parting and masticating naturally to chew and bite a warm pastel-pink jelly candy. Full mouth-only framing highlighting realistic skin surface and highly humid lips. The candy has highly viscous elasticity, showing organic saliva fibers, natural chewing cycles, and smooth muscular tension as the teeth bite through cleanly and organically. Soft professional studio lighting with pink and purple backlights, Ultra HD, realistic skin details.",
    viralTips: [
      "Glaze Prep: Coat lips in high-viscosity clear lip oil immediately before filming for that viral mirrored mirror effect.",
      "Camera Setup: Zoom in 2.5x with high speed filming (120fps or 240fps) for flawless slow-motion jelly physics.",
      "Audio Focus: Place ADHD BOY spatial microphones 2 inches below the mouth. Capture the exact high-frequency sticky snap.",
      "Lighting Edge: Place a strong neon-pink LED bar behind the jelly so it glows from within like a sunset glass artifact."
    ]
  },
  {
    title: "Electric Popping Caviar",
    candyType: "Popping Candy",
    color: "Electric Turquoise Blue",
    mouthStyle: "Open Mouth Chewing",
    textureEffects: "Fizzy Popping Caviar",
    imagePrompt: "An ultra-detailed cinematic macro close-up of a glamorous female mouth, shot from a strictly frontal perspective, facing the camera directly forward with absolute centered symmetry. Plump gorgeous wet-shine lips coated in shimmering clear lip glaze, slightly parted to showcase hundreds of miniature electric turquoise blue popping candy crystals and candy pearls resting on the tongue. Studio camera light catching the neon cyan refraction of each carbonated sugar pebble. Hyper-realistic skin pores, wet glistening saliva shine, high contrast color grade, 4K depth of field, macro lens capture.",
    videoPrompt: "A vertical cinematic ASMR video shot from a strictly frontal symmetric perspective facing the camera directly forward. Satisfying mouth-only macro framing. Extreme slow motion captures an open mouth with wet turquoise-cyan candy crystals fizzing and crackling dynamically. Slow-mo natural chewing and organic biting processes show the lips closing and parting calmly, triggering the sugar pebbles to pop with tiny visual syrup bubbles and natural saliva lubrication. Tactile studio lighting with soft cyan and majestic amber rim effects, realistic skin, ultra high definition raw close-up.",
    viralTips: [
      "Sensory Timing: Pour fresh popping candy onto the tongue right as the camera starts rolling to capture the intense fizzing.",
      "Sound Design: Amplify highs in post-production. The tiny pops should translate as a crisp, crackling spatial audio effect.",
      "Dark Contrast: Have the creator stand against a matte deep black background so the neon blue candy grabs maximum attention.",
      "Glow Highlight: Use a subtle blue neon ring light directly in front of the subject to create beautiful circular iris reflections."
    ]
  }
];

export default function App() {
  // Chat States
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Welcome, ASMR Creator! 🎬 I am your exclusive ASMR Candy Mouth Prompt Generator, designed to formulate high-retention prompts for your channel's image and video creations. Let's design an absolute masterpiece.\n\nFirst, please tell me:\n\n**1. What is the main candy type?** (e.g. jelly, bubblegum, mochi, syrup candy, popping candy)",
      timestamp: new Date()
    }
  ]);
  const [currentStep, setCurrentStep] = useState<"candy" | "color" | "mouth" | "texture" | "generating" | "completed">("candy");
  const [answers, setAnswers] = useState({
    candyType: "",
    color: "",
    mouthStyle: "",
    textureEffects: ""
  });
  const [userInput, setUserInput] = useState("");

  // Prompt Results Panel States
  const [activePromptPackage, setActivePromptPackage] = useState<PromptPackage | null>(null);
  const [copiedType, setCopiedType] = useState<"image" | "video" | "tip" | null>(null);
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [serverGenerating, setServerGenerating] = useState(false);

  // Quick Tweak Panel States (Synchronized with workspace after chat completes)
  const [tweakCandyType, setTweakCandyType] = useState("");
  const [tweakColor, setTweakColor] = useState("");
  const [tweakMouthStyle, setTweakMouthStyle] = useState("");
  const [tweakTextureEffects, setTweakTextureEffects] = useState("");

  // Saved Library (LocalStorage)
  const [savedLibrary, setSavedLibrary] = useState<Array<{ id: string; title: string; answers: typeof answers; prompt: PromptPackage }>>([]);

  // UI States
  const [visualizerMouthVolume, setVisualizerMouthVolume] = useState<number[]>([12, 24, 8, 38, 48, 14, 28, 42, 10, 32]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Dynamic visualizer loop simulating wet chewing waves
  useEffect(() => {
    const interval = setInterval(() => {
      setVisualizerMouthVolume(prev => prev.map(() => Math.floor(Math.random() * 45) + 5));
    }, 120);
    return () => clearInterval(interval);
  }, []);

  // Sync scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Read saved library from local storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("asmr_channel_prompts");
      if (stored) {
        setSavedLibrary(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load saved prompts library", e);
    }
  }, []);

  // Save to library
  const saveToLibrary = () => {
    if (!activePromptPackage) return;
    const title = `${tweakColor || answers.color} ${tweakCandyType || answers.candyType} - ${tweakTextureEffects || answers.textureEffects || "Sensory Close"}`;
    const newEntry = {
      id: Date.now().toString(),
      title,
      answers: {
        candyType: tweakCandyType || answers.candyType,
        color: tweakColor || answers.color,
        mouthStyle: tweakMouthStyle || answers.mouthStyle,
        textureEffects: tweakTextureEffects || answers.textureEffects
      },
      prompt: activePromptPackage
    };

    const updated = [newEntry, ...savedLibrary];
    setSavedLibrary(updated);
    localStorage.setItem("asmr_channel_prompts", JSON.stringify(updated));
  };

  const deleteFromLibrary = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedLibrary.filter(item => item.id !== id);
    setSavedLibrary(updated);
    localStorage.setItem("asmr_channel_prompts", JSON.stringify(updated));
  };

  // Trigger quick presets
  const selectReadyMadePreset = (concept: typeof READY_MADE_CONCEPTS[0]) => {
    const selectedAns = {
      candyType: concept.candyType,
      color: concept.color,
      mouthStyle: concept.mouthStyle,
      textureEffects: concept.textureEffects
    };
    setAnswers(selectedAns);
    setTweakCandyType(concept.candyType);
    setTweakColor(concept.color);
    setTweakMouthStyle(concept.mouthStyle);
    setTweakTextureEffects(concept.textureEffects);
    
    const formattedPkg: PromptPackage = {
      imagePrompt: concept.imagePrompt,
      videoPrompt: concept.videoPrompt,
      viralTips: concept.viralTips,
      isAiGenerated: false
    };
    setActivePromptPackage(formattedPkg);
    setCurrentStep("completed");

    // Add visual system messages
    setMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender: "user",
        text: `🚀 [Loaded Studio Concept Preset: "${concept.title}"]`,
        timestamp: new Date()
      },
      {
        id: Math.random().toString(),
        sender: "bot",
        text: `Unlocked premium template package for "**${concept.title}**". You can now tweak the parameters live below or copy the cinema specifications!`,
        timestamp: new Date()
      }
    ]);
  };

  // Trigger instant random premium custom formulation that is highly unique
  const triggerSurpriseMe = async () => {
    const surpriseCandies = [
      "Marshmallow Fluff", "Gummy Bear Jelly", "Honeycomb Chunk", "Fizzy Sour Ribbon", 
      "Japanese Mochi Candy", "Stretchy Bubblegum Balloon", "Menthol Popping Pebbles", 
      "Rainbow Rock Sugar", "Viscous Caramel Core", "Sugar-Glass Shards", 
      "Vibrant Sherbet Slush", "Sticky Taffy Melt", "Gelatinous Water Cube",
      "Pomegranate Fruit Leather", "Creamy Nougat Slab", "Glistening Maple Glaze",
      "Sour Gummy Ring", "Melting Cotton Candy Glow", "Crystalized Licorice Strand", "Sweet Jelly Boba Pearl"
    ];

    const surpriseColors = [
      "Neon Ultraviolet Pink", "Electric Aqua Blue", "Glossy Crimson Ruby", 
      "Acidic Poison Lime", "Translucent Peach Glow", "Iridescent Pearl White", 
      "Mystic Violet Gradient", "Vivid Sunset Amber", "Frozen Ice Diamond", 
      "Liquid Rose Gold", "Chameleon Color-Shift", "Opaque Mint Pastel",
      "Deep Plum Lilac", "Saturated Cherry Cyan", "Fluorescent Tangerine",
      "Metallic Coral", "Luminous Sakura Pink", "Electric Indigo Shade"
    ];

    const surpriseMouths = [
      "High Glass Hydrated Lips", "Super Mirror Shine Glazed Pout", "Partially Open Chewing Teeth", 
      "Asymmetric Smile with Sugar Crust", "Soft Squeezing Glossy Pout", "Ultra-Hydrate Wet-shine Lips",
      "Crushed Powder Smile Pose", "Chewing Lips capture from Frontal Angle", "Drip-coated Lips parting slowly",
      "Slightly Parted Wet Lips Chewing"
    ];

    const surpriseTextures = [
      "Extremely elastic jelly-pull action", "Slow cascading syrup overflow", "Glittering granular sugar crusting", 
      "Fizzy micro air-bubble release", "Viscous sticky honey-web stringing", "Soft squishy gummy compression",
      "Effervescent bubbling activation", "Brittle shattering glass glaze break"
    ];

    const surpriseDirectors = [
      "captured with Master Prime lens",
      "under cinematic futuristic cyan and hot pink rim lights",
      "using deep focus depth of field with high retention values",
      "with ultra contrast raw specular reflections on the glaze",
      "designed for ASMR lovers with flawless tactile responsiveness",
      "exhibiting mesmerizing organic elasticity",
      "in professional studio soundstage with dark matte background",
      "highlighting absolute purity and vibrant food styling details",
      "featuring extreme close up resolution with zero watermark",
      "optimized for maximum sensory reaction on vertical mobile screens"
    ];

    // Select randomly
    const randomCandy = surpriseCandies[Math.floor(Math.random() * surpriseCandies.length)];
    const randomColor = surpriseColors[Math.floor(Math.random() * surpriseColors.length)];
    const randomMouth = surpriseMouths[Math.floor(Math.random() * surpriseMouths.length)];
    const randomTexture = surpriseTextures[Math.floor(Math.random() * surpriseTextures.length)];
    
    // Select two non-equal directors to guarantee absolute custom wording uniqueness
    const dirIdx1 = Math.floor(Math.random() * surpriseDirectors.length);
    let dirIdx2 = Math.floor(Math.random() * surpriseDirectors.length);
    while (dirIdx2 === dirIdx1) {
      dirIdx2 = Math.floor(Math.random() * surpriseDirectors.length);
    }
    const director1 = surpriseDirectors[dirIdx1];
    const director2 = surpriseDirectors[dirIdx2];

    const randomID = Math.floor(1000 + Math.random() * 9000);
    const surpriseConceptTitle = `Surprise Code #${randomID}`;

    const randomizedInputs = {
      candyType: randomCandy,
      color: randomColor,
      mouthStyle: randomMouth,
      textureEffects: `${randomTexture}, ${director1}, and ${director2}`
    };

    setAnswers(randomizedInputs);
    setTweakCandyType(randomCandy);
    setTweakColor(randomColor);
    setTweakMouthStyle(randomMouth);
    setTweakTextureEffects(`${randomTexture}, ${director1}, and ${director2}`);

    setCurrentStep("generating");

    const stamp = Date.now();
    // Add visual system messages
    setMessages(prev => [
      ...prev,
      {
        id: `surprise-user-${stamp}`,
        sender: "user",
        text: `🎲 [SURPRISE ME! Activated concept formulation: "${randomColor} ${randomCandy}"]`,
        timestamp: new Date()
      },
      {
        id: `surprise-bot-${stamp}`,
        sender: "bot",
        text: `Curating fully randomized custom sensory recipe **${surpriseConceptTitle}**...\n\n- **Candy Type**: ${randomCandy}\n- **Color/Hue**: ${randomColor}\n- **Lips Presentation**: ${randomMouth}\n- **Textures**: ${randomTexture}\n\nRunning prompt compiler now...`,
        timestamp: new Date()
      }
    ]);

    // Go ahead and request prompts
    await generatePromptsFromServer(randomizedInputs);
    setCurrentStep("completed");

    setMessages(prev => [
      ...prev,
      {
        id: `surprise-complete-${stamp}`,
        sender: "bot",
        text: `✨ Completed! Unique prompt layout **${surpriseConceptTitle}** successfully synthesized. Ready to copy from the Creator Specification Desk.`,
        timestamp: new Date()
      }
    ]);
  };

  // Core Request to Express endpoint to generate prompts with automatic local robust client-side fallback
  const generatePromptsFromServer = async (inputs: typeof answers) => {
    setServerGenerating(true);
    try {
      const response = await fetch("/api/generate-prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs)
      });
      
      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data || !data.imagePrompt || !data.videoPrompt) {
        throw new Error("Invalid or incomplete data received from server");
      }
      
      setActivePromptPackage({
        imagePrompt: data.imagePrompt,
        videoPrompt: data.videoPrompt,
        viralTips: data.viralTips || [],
        isAiGenerated: !!data.isAiGenerated
      });
    } catch (e) {
      console.error("Failed to generate from backend, using safe rendering fallbacks", e);
      
      // Beautiful fallbacks derived from your steps recursively with direct front camera and ultra-natural bites & chews
      const formattedCandy = `${inputs.color || "Glossy"} ${inputs.candyType || "Candy"}`;
      const textureDetail = inputs.textureEffects ? `, featuring ${inputs.textureEffects}` : "";
      
      const fallbackImage = `An ultra-detailed cinematic macro close-up of attractive lips chewing on ${formattedCandy}${textureDetail}. Shot from a strictly frontal perspective, facing the camera directly forward with absolute centered symmetry, highlighting intense high gloss lip gloss and wet mirror shine on perfectly sculpted lips. Realistic detailed texture on the candy itself, visible fine granules, micro sugar crystals, and intricate light reflection from professional studio lighting. High contrast color grading, 4K camera quality, hyperrealistic depth of field, raw and organic look, strictly no text and no watermarks on the capture.`;
      
      const fallbackVideo = `A vertical cinematic slow motion macro close-up video focusing entirely on the lips and open mouth, shot from a strictly frontal symmetric camera view facing directly forward. The subject is chewing a piece of ${formattedCandy}${textureDetail} in an extremely natural, organic manner. Realistic skin pores, wet gloss textures, and visible teeth biting down with natural force and muscular tension. Extremely natural mastication (chewing cycles) showing genuine suction, lips pressing naturally, and soft saliva strands stretching organically as the mouth parts and bites the candy. Realism and satisfying tactile stickiness, soft studio lighting with pink and blue rim light accents, ultra HD camera, organic natural motion capture.`;
      
      const fallbackTips = [
        "Camera Setup: Use a 100mm Macro Lens or high-end smartphone Macro Mode. Keep the camera locked at a slight upward angle, completely focused on the lips.",
        "ADHD BOY Spatial Separation: Place your ASMR condenser microphones 3 inches from the face on the left and right side to capture distinct, satisfying chewing sounds.",
        "Lighting Angle: Set up a strong, diffuse key light at 45 degrees, and place a colored pink/blue LED bar behind the subject's neck for that viral neon edge refraction.",
        "Candy Prep: Freeze jelly candies slightly before shooting for the absolute best, most stretchy tension pull on camera."
      ];

      setActivePromptPackage({
        imagePrompt: fallbackImage,
        videoPrompt: fallbackVideo,
        viralTips: fallbackTips,
        isAiGenerated: false
      });
    } finally {
      setServerGenerating(false);
    }
  };

  // Handles each conversational answer
  const handleAnswerSubmit = async (answerVal: string) => {
    if (!answerVal.trim()) return;

    const newMessages = [...messages];
    newMessages.push({
      id: `user-${currentStep}-${Date.now()}`,
      sender: "user",
      text: answerVal,
      timestamp: new Date()
    });

    const updatedAnswers = { ...answers };

    if (currentStep === "candy") {
      updatedAnswers.candyType = answerVal;
      setTweakCandyType(answerVal);
      setAnswers(updatedAnswers);
      setCurrentStep("color");
      newMessages.push({
        id: `bot-color-${Date.now()}`,
        sender: "bot",
        text: "Beautiful choice! Next up, to establish gorgeous contrasting visual aesthetics:\n\n**2. What is the candy color?** (e.g. pink, red, neon blue, transparent, gradient)",
        timestamp: new Date()
      });
    } else if (currentStep === "color") {
      updatedAnswers.color = answerVal;
      setTweakColor(answerVal);
      setAnswers(updatedAnswers);
      setCurrentStep("mouth");
      newMessages.push({
        id: `bot-lips-${Date.now()}`,
        sender: "bot",
        text: "A highly viral hue. Plumpness and wet glow are the major click-through hooks on social streams! Let me know:\n\n**3. Describe the mouth & lips style:** (e.g. glossy lips, wet shine, open mouth, slow biting, chewing)",
        timestamp: new Date()
      });
    } else if (currentStep === "mouth") {
      updatedAnswers.mouthStyle = answerVal;
      setTweakMouthStyle(answerVal);
      setAnswers(updatedAnswers);
      setCurrentStep("texture");
      newMessages.push({
        id: `bot-texture-${Date.now()}`,
        sender: "bot",
        text: "Outstanding direction. Let's finish with that sensory, close-up texture trick that drives high retention loop views:\n\n**4. Any textures or effects you want?** (e.g. jelly stretch, syrup drip, sugar crystals, sticky pull)",
        timestamp: new Date()
      });
    } else if (currentStep === "texture") {
      updatedAnswers.textureEffects = answerVal;
      setTweakTextureEffects(answerVal);
      setAnswers(updatedAnswers);
      setCurrentStep("generating");

      newMessages.push({
        id: `bot-gen-${Date.now()}`,
        sender: "bot",
        text: "Perfect recipe captured! 🍬 Locking variables into the SatisfyASMR prompt engine. Building your detailed macro specification sheets now...",
        timestamp: new Date()
      });
      setMessages(newMessages);

      // Trigger actual server generation
      await generatePromptsFromServer(updatedAnswers);
      setCurrentStep("completed");

      // Append results loaded message
      setMessages(prev => [
        ...prev,
        {
          id: `bot-complete-${Date.now()}`,
          sender: "bot",
          text: "🚀 Prompt construction completed. I have structured your realistic macro image prompt, cinematic vertical slow-motion video prompt, and advanced filming hacks directly in the dashboard area on the right!",
          timestamp: new Date()
        }
      ]);
      return;
    }

    setMessages(newMessages);
    setUserInput("");
  };

  // Instantly regenerate prompt on tweak adjustment
  const handleTweakSave = async () => {
    const updatedAnswers = {
      candyType: tweakCandyType,
      color: tweakColor,
      mouthStyle: tweakMouthStyle,
      textureEffects: tweakTextureEffects
    };
    setAnswers(updatedAnswers);
    await generatePromptsFromServer(updatedAnswers);
  };

  // Reset chat
  const resetWorkspace = () => {
    setAnswers({ candyType: "", color: "", mouthStyle: "", textureEffects: "" });
    setCurrentStep("candy");
    setActivePromptPackage(null);
    setMessages([
      {
        id: "reset-init",
        sender: "bot",
        text: "Studio reset complete. Let's curate our next cinematic concept. First question:\n\n**1. What is the main candy type?** (e.g. jelly, bubblegum, mochi, syrup candy, popping candy)",
        timestamp: new Date()
      }
    ]);
  };

  // Copy with dynamic success indicator
  const copyText = (text: string, type: "image" | "video" | "tip") => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  return (
    <div className="min-h-screen bg-studio-dark text-slate-100 flex flex-col font-sans transition-all duration-300 antialiased selection:bg-brand-pink selection:text-white">
      
      {/* Top Professional Header - Exclusive Platform Workspace */}
      <header className="border-b border-white/10 bg-studio-card/85 backdrop-blur-md sticky top-0 z-40 px-4 py-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-brand-pink to-brand-blue opacity-50 blur-sm animate-pulse"></div>
              <div className="relative bg-[#000] p-2 rounded-lg border border-brand-pink/35 flex items-center justify-center shadow-[0_0_15px_rgba(255,0,127,0.35)]">
                <Volume2 className="h-6 w-6 text-brand-pink" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] tracking-[0.2em] font-mono text-brand-pink font-bold uppercase bg-brand-pink/10 px-2 py-0.5 rounded">
                  CHANNEL EXCLUSIVE
                </span>
                <span className="text-[9px] tracking-[0.2em] font-mono text-brand-blue font-bold uppercase bg-brand-blue/10 px-2 py-0.5 rounded">
                  PATENT BY ADHD BOY
                </span>
                <span className="h-2 w-2 rounded-full bg-brand-blue animate-ping"></span>
              </div>
              <h1 id="app-title" className="text-xl font-light tracking-[0.14em] uppercase text-white flex items-center gap-1.5 mt-1">
                Candy Vision <span className="font-bold text-brand-pink">Studio</span>
              </h1>
            </div>
          </div>

          {/* Real-time soundwave element simulating spatial capture */}
          <div className="flex items-center gap-2 bg-studio-element/80 border border-white/10 rounded-full py-1.5 px-4 shadow-[0_0_15px_rgba(0,209,255,0.06)]">
            <span className="text-[9px] font-mono text-white/50 uppercase tracking-[0.2em]">ADHD BOY Level</span>
            <div className="flex items-end gap-0.5 h-4 w-28">
              {visualizerMouthVolume.map((vol, i) => (
                <div
                  key={i}
                  style={{ height: `${vol}%` }}
                  className="w-1 bg-gradient-to-t from-brand-pink to-brand-blue rounded-full transition-all duration-100"
                />
              ))}
            </div>
          </div>
        </div>
      </header>


      {/* Main Layout Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
        
        {/* Left Side: Conversational Host & Step parameters (spanning 5 columns) */}
        <section className="lg:col-span-5 flex flex-col bg-[#0C0C0C] border border-white/10 rounded-2xl overflow-hidden shadow-2xl h-[calc(100vh-140px)] min-h-[600px] max-h-[850px] relative">
          
          {/* Header info bar */}
          <div className="bg-[#080808] px-4 py-3 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-brand-pink"></span>
              <p className="text-[10px] sm:text-xs font-bold font-display uppercase tracking-[0.12em] text-slate-300">Sensory Interviewer</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={triggerSurpriseMe}
                className="text-[9px] uppercase font-bold tracking-wider text-brand-blue hover:text-white transition-colors flex items-center gap-1 bg-brand-blue/10 hover:bg-brand-blue/20 py-1 px-2 rounded-lg border border-brand-blue/20 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                SURPRISE 🎲
              </button>
              <button
                onClick={resetWorkspace}
                className="text-[9px] uppercase font-bold tracking-wider text-white/50 hover:text-brand-pink transition-colors flex items-center gap-1 bg-[#111111] hover:bg-brand-pink/10 py-1 px-2 rounded-lg border border-white/10 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-brand-pink/10 text-white rounded-tr-none border border-brand-pink/35 shadow-[0_0_15px_rgba(255,0,127,0.05)]"
                        : "bg-[#151515] text-white rounded-tl-none border border-white/5 shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
                    }`}
                  >
                    {/* Bot Title & Branding */}
                    {msg.sender === "bot" && (
                      <div className="flex items-center gap-1.5 mb-2 text-brand-pink font-bold text-[10px] tracking-widest uppercase">
                        <Sparkle className="h-3 w-3 fill-brand-pink" />
                        Prompt Coach
                      </div>
                    )}
                    
                    {/* Render message formatting simply */}
                    <div className="whitespace-pre-line space-y-1">
                      {msg.text.split("**").map((text, index) => {
                        if (index % 2 === 1) {
                          return <strong key={index} className="text-brand-pink font-semibold">{text}</strong>;
                        }
                        return text;
                      })}
                    </div>

                    <div className="text-[10px] text-white/30 text-right mt-1.5 font-mono">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Simulated Server Loading state */}
            {serverGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="max-w-[80%] rounded-2xl p-4 bg-[#151515] border border-brand-blue/30 text-slate-300 rounded-tl-none flex items-center gap-3">
                  <div className="relative flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-brand-pink opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-pink"></span>
                  </div>
                  <span className="text-[11px] font-mono text-brand-blue animate-pulse uppercase tracking-wider">Running secure Gemini API formulation...</span>
                </div>
              </motion.div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Interactive Suggestions Pill Drawer */}
          {currentStep !== "completed" && currentStep !== "generating" && (
            <div className="px-4 py-2 border-t border-white/5 bg-[#080808]/40">
              <span className="text-[9px] font-mono text-white/40 block mb-2 tracking-[0.2em] uppercase">Quick Suggestion Pills:</span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {currentStep === "candy" &&
                  PRESETS.candyType.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleAnswerSubmit(item)}
                      className="text-xs bg-[#111111] hover:bg-brand-pink/20 hover:border-brand-pink/40 text-white/80 hover:text-white px-2.5 py-1 rounded-full border border-white/5 transition-all cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                {currentStep === "color" &&
                  PRESETS.color.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleAnswerSubmit(item)}
                      className="text-xs bg-[#111111] hover:bg-brand-pink/20 hover:border-brand-pink/40 text-white/80 hover:text-white px-2.5 py-1 rounded-full border border-white/5 transition-all cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                {currentStep === "mouth" &&
                  PRESETS.mouthStyle.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleAnswerSubmit(item)}
                      className="text-xs bg-[#111111] hover:bg-brand-pink/20 hover:border-brand-pink/40 text-white/80 hover:text-white px-2.5 py-1 rounded-full border border-white/5 transition-all cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                {currentStep === "texture" &&
                  PRESETS.textures.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleAnswerSubmit(item)}
                      className="text-xs bg-[#111111] hover:bg-brand-pink/20 hover:border-brand-pink/40 text-white/80 hover:text-white px-2.5 py-1 rounded-full border border-white/5 transition-all cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Interactive Input Area */}
          <div className="p-4 border-t border-white/10 bg-[#080808]/80">
            {currentStep !== "completed" && currentStep !== "generating" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (userInput.trim()) {
                    handleAnswerSubmit(userInput);
                  }
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder={`Type answer for ${
                    currentStep === "candy" ? "candy type..." : currentStep === "color" ? "candy color..." : currentStep === "mouth" ? "lips presentation..." : "textures & triggers..."
                  }`}
                  className="flex-1 bg-[#111111] border border-white/10 text-white placeholder:text-white/30 text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:border-brand-pink focus:ring-1 focus:ring-brand-pink"
                />
                <button
                  type="submit"
                  disabled={!userInput.trim()}
                  className="bg-brand-pink hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all p-2.5 rounded-xl text-white shadow-md flex items-center justify-center cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="text-center py-2 text-xs font-mono text-white/40">
                ⭐ Generator Active. Start over with <span className="text-brand-pink font-bold hover:underline cursor-pointer" onClick={resetWorkspace}>Reset Bot</span>.
              </div>
            )}
          </div>
        </section>

        {/* Right Side: Primary Creator Studio Results Panel & Quick Tweak (spanning 7 columns) */}
        <section className="lg:col-span-12 xl:col-span-7 flex flex-col gap-6">
          
          {/* Main Workspace Frame */}
          <div className="bg-[#0C0C0C] border border-white/10 rounded-2xl overflow-hidden shadow-2xl p-6 relative min-h-[500px]">
            
            {/* Visual background ambient orb */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-pink/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-10 left-10 w-80 h-80 bg-brand-blue/5 rounded-full blur-3xl pointer-events-none" />
 
            {/* Prompt HUD Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6 relative">
              <div>
                <h2 className="text-sm font-bold font-display uppercase tracking-[0.15em] text-white flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-brand-blue" />
                  Creator Specification Desk
                </h2>
                <p className="text-xs text-white/40 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Copy production blueprints cleanly or iterate parameters on the fly</span>
                  <span className="text-[9px] bg-brand-pink/15 text-brand-pink font-mono px-1.5 py-0.5 rounded border border-brand-pink/20 uppercase tracking-wider font-bold">Patented by ADHD Boy</span>
                </p>
              </div>
 
              {/* Status or Save Actions */}
              {activePromptPackage && (
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={saveToLibrary}
                    className="text-[10px] uppercase font-bold tracking-widest bg-[#111111] hover:bg-brand-pink/10 text-brand-pink py-1.5 px-3 rounded-lg border border-white/10 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    Save concept
                  </button>
                  <span className="text-[9px] font-mono tracking-widest bg-brand-blue/10 text-brand-blue px-2.5 py-1 rounded border border-brand-blue/20 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    {activePromptPackage.isAiGenerated ? "AI GENERATED" : "OPTIMIZED PATTERN"}
                  </span>
                </div>
              )}
            </div>
 
            {/* Empty view: Prompt Desk locked till inputs are present */}
            {!activePromptPackage ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4">
                <div className="h-16 w-16 rounded-2xl bg-[#111111] border border-white/10 flex items-center justify-center text-brand-pink/40 mb-4 animate-bounce">
                  <Sparkles className="h-8 w-8 text-brand-pink" />
                </div>
                <h3 className="text-sm uppercase font-bold tracking-widest text-[#FFF]">Workspace Locked</h3>
                <p className="text-xs text-white/40 max-w-sm mt-1.5 leading-relaxed">
                  Complete the quick step-by-step interview with the host or load an iconic predefined ASMR preset below to unlock the workspace.
                </p>

                <button
                  onClick={triggerSurpriseMe}
                  className="mt-6 px-10 py-4 bg-gradient-to-r from-brand-pink via-purple-600 to-brand-blue hover:opacity-95 text-xs font-bold uppercase tracking-[0.2em] rounded-xl text-white shadow-[0_0_30px_rgba(255,0,127,0.4)] hover:shadow-[0_0_45px_rgba(0,209,255,0.5)] transition-all duration-300 transform active:scale-95 cursor-pointer flex items-center gap-2 border border-white/20"
                >
                  <Sparkles className="h-4 w-4 animate-pulse text-yellow-300" />
                  SURPRISE ME 🎲
                </button>

                {/* Instant Presets Selection */}
                <div className="mt-8 w-full max-w-md">
                  <div className="text-[10px] font-mono text-white/40 uppercase tracking-[0.2em] mb-3">
                    ✨ Instant-Load Iconic Templates:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {READY_MADE_CONCEPTS.map((concept, index) => (
                      <button
                        key={index}
                        onClick={() => selectReadyMadePreset(concept)}
                        className="p-3 bg-studio-dark hover:bg-[#111111] rounded-xl border border-white/5 hover:border-brand-pink/30 text-left transition-all group flex flex-col gap-1 cursor-pointer"
                      >
                        <span className="text-xs font-bold text-brand-pink flex items-center justify-between w-full">
                          {concept.title}
                          <ChevronRight className="h-3 w-3 text-white/30 group-hover:text-brand-pink transition-colors" />
                        </span>
                        <span className="text-[10px] text-white/40">
                          {concept.color} • {concept.candyType}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* 1. IMAGE PROMPT BOX */}
                <div className="bg-[#111111] rounded-xl border border-white/5 p-5 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-pink flex items-center gap-1.5">
                      <Camera className="h-4 w-4" />
                      Image Generation Prompt
                    </span>
                    <button
                      onClick={() => copyText(activePromptPackage.imagePrompt, "image")}
                      className={`text-[10px] font-bold uppercase tracking-widest py-1.5 px-3 rounded-md transition-all flex items-center gap-1.5 ${
                        copiedType === "image"
                          ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/30"
                          : "bg-[#080808] text-white/75 hover:bg-[#151515] hover:text-white border border-white/10 cursor-pointer"
                      }`}
                    >
                      {copiedType === "image" ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Prompt
                        </>
                      )}
                    </button>
                  </div>
                  <div className="p-3 bg-[#151515] rounded-lg border border-white/5">
                    <p className="text-sm text-white/90 leading-relaxed font-mono selection:bg-brand-pink/30">
                      {activePromptPackage.imagePrompt}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-blue">Macro Close-up</span>
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-blue">High Gloss Lip Gloss</span>
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-blue">Translucent Refractions</span>
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-blue">No Watermark</span>
                  </div>
                </div>
 
                {/* 2. VIDEO PROMPT BOX */}
                <div className="bg-[#111111] rounded-xl border border-white/5 p-5 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-blue flex items-center gap-1.5">
                      <Tv className="h-4 w-4" />
                      Cinematic Video Prompt
                    </span>
                    <button
                      onClick={() => copyText(activePromptPackage.videoPrompt, "video")}
                      className={`text-[10px] font-bold uppercase tracking-widest py-1.5 px-3 rounded-md transition-all flex items-center gap-1.5 ${
                        copiedType === "video"
                          ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/30"
                          : "bg-[#080808] text-white/75 hover:bg-[#151515] hover:text-white border border-white/10 cursor-pointer"
                      }`}
                    >
                      {copiedType === "video" ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Prompt
                        </>
                      )}
                    </button>
                  </div>
                  <div className="p-3 bg-[#151515] rounded-lg border border-white/5">
                    <p className="text-sm text-white/90 leading-relaxed font-mono selection:bg-brand-pink/30">
                      {activePromptPackage.videoPrompt}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-pink">Slow motion chewing</span>
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-pink">Mouth-only framing</span>
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-pink">Stretchy candy physics</span>
                    <span className="text-[9px] font-mono bg-[#080808] border border-white/5 px-2 py-0.5 rounded text-brand-pink">Extreme satisfy</span>
                  </div>
                </div>
 
                {/* 3. VIRAL ASMR PRODUCTION TIPS */}
                <div className="bg-[#111111]/60 rounded-xl border border-white/5 p-5 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-[0.15em] text-amber-500 flex items-center gap-1.5">
                    <Lightbulb className="h-4 w-4" />
                    ADHD BOY Viral tips & Production specifications
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {activePromptPackage.viralTips && activePromptPackage.viralTips.map((tip, idx) => (
                      <div key={idx} className="flex gap-2.5 bg-[#151515] p-3 rounded-lg border border-white/5 text-xs text-white/80">
                        <span className="text-brand-pink font-bold font-mono">0{idx + 1}.</span>
                        <p className="leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
 
                {/* 4. LIVE SPECIFICATION ADJUSTER (QUICK-TWEAK) */}
                <div className="border-t border-white/10 pt-5 mt-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.2em] flex items-center gap-1">
                      <Sliders className="h-3 w-3" />
                      Live Customizer Settings
                    </h3>
                    <span className="text-[10px] text-white/30 italic">Adjust values below and click refresh</span>
                  </div>
 
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-white/40 block mb-1 uppercase tracking-wider">Candy Type</label>
                      <input
                        type="text"
                        value={tweakCandyType}
                        onChange={(e) => setTweakCandyType(e.target.value)}
                        className="w-full text-xs bg-[#080808] border border-white/10 p-2.5 rounded-lg text-white font-mono focus:outline-none focus:border-brand-pink"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-white/40 block mb-1 uppercase tracking-wider">Color Hue</label>
                      <input
                        type="text"
                        value={tweakColor}
                        onChange={(e) => setTweakColor(e.target.value)}
                        className="w-full text-xs bg-[#080808] border border-white/10 p-2.5 rounded-lg text-white font-mono focus:outline-none focus:border-brand-pink"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-white/40 block mb-1 uppercase tracking-wider">Lips style</label>
                      <input
                        type="text"
                        value={tweakMouthStyle}
                        onChange={(e) => setTweakMouthStyle(e.target.value)}
                        className="w-full text-xs bg-[#080808] border border-white/10 p-2.5 rounded-lg text-white font-mono focus:outline-none focus:border-brand-pink"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-white/40 block mb-1 uppercase tracking-wider">Textures & Triggers</label>
                      <input
                        type="text"
                        value={tweakTextureEffects}
                        onChange={(e) => setTweakTextureEffects(e.target.value)}
                        className="w-full text-xs bg-[#080808] border border-white/10 p-2.5 rounded-lg text-white font-mono focus:outline-none focus:border-brand-pink"
                      />
                    </div>
                  </div>
 
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={handleTweakSave}
                      className="bg-brand-pink hover:opacity-90 hover:shadow-[0_0_20px_rgba(255,0,127,0.4)] text-xs font-bold uppercase tracking-widest py-2.5 px-6 rounded-xl text-white transition-all duration-300 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" />
                      Regenerate Blueprints
                    </button>
                  </div>
                </div>
 
              </div>
            )}
 
          </div>
 
          {/* Saved History Collection */}
          {savedLibrary.length > 0 && (
            <div className="bg-[#0C0C0C] border border-white/10 rounded-2xl p-5 shadow-lg relative">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <h3 className="text-xs font-bold font-display tracking-[0.12em] uppercase text-white flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-brand-pink" />
                  Sensory Concept Vault ({savedLibrary.length})
                </h3>
                <span className="text-[9px] text-white/40 tracking-[0.15em] uppercase font-mono">Stored Locally</span>
              </div>
 
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
                {savedLibrary.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setAnswers(item.answers);
                      setTweakCandyType(item.answers.candyType);
                      setTweakColor(item.answers.color);
                      setTweakMouthStyle(item.answers.mouthStyle);
                      setTweakTextureEffects(item.answers.textureEffects);
                      setActivePromptPackage(item.prompt);
                    }}
                    className="p-3 bg-[#111111] hover:bg-[#151515] rounded-xl border border-white/5 hover:border-brand-pink/30 text-left transition-all cursor-pointer flex justify-between items-center group"
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="text-xs font-bold text-white truncate group-hover:text-brand-pink transition-colors">
                        {item.title}
                      </p>
                      <p className="text-[9px] text-white/40 mt-1 uppercase tracking-widest font-mono">
                        {item.answers.candyType} ({item.answers.color})
                      </p>
                    </div>
                    <button
                      onClick={(e) => deleteFromLibrary(item.id, e)}
                      className="text-white/30 hover:text-red-400 p-1 rounded hover:bg-studio-dark transition-all cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
 
        </section>
 
      </main>
 
      {/* Footer detailing system ownership */}
      <footer className="border-t border-white/10 bg-[#080808] py-6 text-center text-slate-400 text-xs px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[11px]">
          <p className="text-white/30">
            © 2026 SatisfyASMR. Patented system designed & engineered by <span className="text-brand-pink font-bold hover:text-brand-blue transition-colors">ADHD Boy</span>. All Rights Reserved.
          </p>
          <div className="flex gap-4">
            <span className="hover:text-brand-pink transition-colors cursor-pointer">4K Macro Specifications</span>
            <span className="text-white/20">•</span>
            <span className="hover:text-brand-blue transition-colors cursor-pointer">ADHD BOY Realism Masterclass</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
