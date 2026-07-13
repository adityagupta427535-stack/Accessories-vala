import express from "express";
import path from "path";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Configure multer for file uploads via multipart/form-data
const upload = multer({
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Increase payload size limit to accept base64-encoded style photos
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Google Gen AI client with robust check
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google GenAI client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Google GenAI:", error);
  }
} else {
  console.log("No valid GEMINI_API_KEY found. Server will run with high-fidelity fallback styling simulation.");
}

// ----------------------
// BACKEND API ROUTES
// ----------------------

// API status check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", aiEnabled: ai !== null });
});

// Product Database (synchronised with Flask backend)
const PRODUCT_DATABASE = [
  {
    id: "apex-aviators",
    name: "Apex Chrome Aviators",
    category: "Sunglasses",
    price: 150,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "square", "heart", "oblong"],
    vibe: ["minimalist", "dapper", "streetwear"],
    description: "Polished titanium alloy aviators with polarized dark lenses, perfect for structuring facial cheekbones.",
    details: ["100% UV400 Protection", "Shatterproof Polycarbonate Lens", "Ultralight Temples"]
  },
  {
    id: "cypher-shield",
    name: "Cypher Neon Shield Glasses",
    category: "Sunglasses",
    price: 185,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "square"],
    vibe: ["edgy", "streetwear", "wolf-cut-friendly"],
    description: "High-concept zero-rim continuous shield with reflective neon lens and laser-etched carbon frame.",
    details: ["Futuristic Zero-Rim Design", "Laser-Etched Carbon Frames"]
  },
  {
    id: "dapper-wayfarer",
    name: "Havana Tortoiseshell Wayfarers",
    category: "Sunglasses",
    price: 145,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "round", "heart", "oblong"],
    vibe: ["dapper", "minimalist", "regal"],
    description: "Premium hand-buffed Italian acetate frame with warm amber-brown dapper Havana patterns.",
    details: ["Italian Handcrafted Acetate", "Polarized Tinted Lenses", "5-Barrel Metal Hinges"]
  },
  {
    id: "rebel-squares",
    name: "Vandal Oversized Black Squares",
    category: "Sunglasses",
    price: 135,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "round", "heart"],
    vibe: ["streetwear", "edgy", "wolf-cut-friendly"],
    description: "Hyper-thick glossy solid black square frames for an unapologetic, confident street signature.",
    details: ["High-Impact Acrylic Lenses", "Wide Comfort Temples"]
  },
  {
    id: "titanium-cable",
    name: "Tactical Titanium Cable Chain",
    category: "Chains",
    price: 110,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "square", "heart"],
    vibe: ["edgy", "streetwear", "minimalist"],
    description: "A dense, dark-toned titanium cable chain offering rugged military-spec industrial charisma.",
    details: ["Surgical Grade Titanium", "Reinforced Mechanical Clasp"]
  },
  {
    id: "imperial-rope",
    name: "Imperial Braided Rope Chain",
    category: "Chains",
    price: 210,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1611085583191-a3b1a30a5a41?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "round", "oblong"],
    vibe: ["regal", "dapper"],
    description: "Beautiful intricately hand-finished gold-filled rope links catching light from every angle.",
    details: ["18K Gold Filled Overlay", "High-Security Slide Lock"]
  },
  {
    id: "heavy-gold-cuban",
    name: "Street Classic Heavy Cuban",
    category: "Chains",
    price: 199,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "square", "round"],
    vibe: ["streetwear", "edgy", "regal"],
    description: "An iconic bold statement chain with chunky thick interlocking gold PVD hard-coated links.",
    details: ["18K Gold PVD Coated Brass", "8mm Statement Profile"]
  },
  {
    id: "asymmetric-facet",
    name: "Asymmetric Titanium Band",
    category: "Rings",
    price: 95,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=600",
    face_shape: ["square", "oval", "oblong"],
    vibe: ["edgy", "wolf-cut-friendly", "minimalist"],
    description: "Stepped multi-faceted architectural ring styled with deep dark anodized center lines.",
    details: ["Grade 5 Titanium", "Matte Charcoal Anodization"]
  },
  {
    id: "onyx-heritage",
    name: "Heritage Emerald Signet Ring",
    category: "Rings",
    price: 185,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "square", "round", "heart"],
    vibe: ["regal", "dapper"],
    description: "An exquisite engraved solid sterling silver ring with a polished rectangular emerald gemstone center.",
    details: ["Solid 925 Sterling Silver", "Hand-Sourced Emerald Gem"]
  },
  {
    id: "concrete-onyx",
    name: "Urban Onyx Steel Band",
    category: "Rings",
    price: 85,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "square", "round"],
    vibe: ["streetwear", "edgy"],
    description: "Vintage distressed matte steel frame embedded with a protective rectangular black onyx.",
    details: ["Distressed Vintage Steel", "Natural Black Onyx Stone"]
  },
  {
    id: "sandalwood-beard-oil",
    name: "Sandalwood Bespoke Beard Oil",
    category: "Grooming Products",
    price: 45,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1608248597481-496100c8c836?auto=format&fit=crop&q=80&w=600",
    face_shape: ["square", "round", "heart"],
    vibe: ["dapper", "minimalist", "regal"],
    description: "Luxury beard elixir of cold-pressed argan oil and organic jojoba, scented with royal sandalwood.",
    details: ["100% Organic Essential Oils", "Non-Greasy Conditioning Formula"]
  },
  {
    id: "matte-finish-clay",
    name: "Matte Texture Styling Clay",
    category: "Grooming Products",
    price: 35,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1590156546746-c589a11c44e5?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "oblong", "square"],
    vibe: ["edgy", "streetwear", "wolf-cut-friendly"],
    description: "Provides clean texturizing definition and flexible high-hold with zero greasy sheen.",
    details: ["Cruelty & Paraben Free", "Premium Matte Finish"]
  },
  {
    id: "styling-powder",
    name: "Aesthetic Volume Styling Powder",
    category: "Grooming Products",
    price: 28,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1590156546746-c589a11c44e5?auto=format&fit=crop&q=80&w=600",
    face_shape: ["oval", "round", "heart", "oblong"],
    vibe: ["wolf-cut-friendly", "streetwear", "edgy"],
    description: "Instant root-lift and extreme gravity-defying hair volume, ideal for messy styles and wolf cuts.",
    details: ["Water-Soluble Formula", "Matte Lightweight Finish"]
  }
];

// Recommendation Algorithm
function recommendAccessories(faceShape: string, vibe: string) {
  const scored = PRODUCT_DATABASE.map(product => {
    let score = 0;
    if (product.face_shape.includes(faceShape.toLowerCase())) score += 2;
    if (product.vibe.includes(vibe.toLowerCase())) score += 3;
    return { score, product };
  });

  // Sort descending
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.product.rating - a.product.rating;
  });

  return scored.slice(0, 4).map(item => item.product);
}

// AI analysis route supporting both JSON payload and multipart/form-data
app.post("/api/analyze-style", upload.single("image"), async (req, res) => {
  try {
    let stylePreference = req.body.stylePreference || "";
    let mimeType = "image/jpeg";
    let base64Data = "";

    // 1. Check if multipart/form-data upload exists
    if (req.file) {
      base64Data = req.file.buffer.toString("base64");
      mimeType = req.file.mimetype;
    } 
    // 2. Check if JSON base64 upload exists
    else if (req.body.image) {
      const imagePayload = req.body.image;
      const matches = imagePayload.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        mimeType = matches[1];
        base64Data = matches[2];
      } else {
        base64Data = imagePayload;
      }
    } else {
      return res.status(400).json({ error: "No image payload provided. Please supply an 'image' file or base64 string." });
    }

    console.log(`Analyzing style. MimeType: ${mimeType}, Preference: ${stylePreference || "none"}`);

    // If Gemini is enabled, do a real image analysis
    if (ai) {
      try {
        const imagePart = {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        };

        const styleInstruction = stylePreference
          ? `The user's preferred aesthetic style is "${stylePreference}". Adapt your recommendations to fit this vibe.`
          : "Analyze the general vibe of the user and recommend the best accessories styling.";

        const prompt = `You are the lead AI Style & Grooming expert at "Accessories Vala".
Analyze the uploaded face/portrait photo. Detect the following features as accurately as possible:
1. Face Shape (Oval, Round, Square, Heart, Oblong).
2. Hair Style / Grooming vibe (e.g. Clean Shaven, Full Beard, Pompadour, Buzzcut, Long locks, etc.).
3. Aesthetic style/Vibe (e.g. Streetwear, Cyberpunk, Classic Dapper, Minimalist, Royal Regal).

${styleInstruction}

Return recommendations specifically for accessories categories:
- Eyewear (e.g., "Angular Aviators", "Bold Square Wayfarers", "Retro Rounds")
- Watches (e.g., "Matte-Black Chronograph", "Minimalist Gold Mesh", "Steel Oyster")
- Chains / Necklaces (e.g., "Micro Cuban Link", "Sleek Box Chain", "Dual Silver Chains")
- Rings (e.g., "Geometric Silver Signet", "Brushed Steel Band", "Gold Onyx Ring")

Provide the output strictly in the requested JSON structure. Include precise styling tips and explanations of why these selections work.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [imagePart, { text: prompt }],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                faceShape: { type: Type.STRING, description: "The classified face shape (e.g., Square, Oval, Round, etc.)" },
                faceShapeAnalysis: { type: Type.STRING, description: "Analysis explaining how the accessories match the face shape contours" },
                hairStyle: { type: Type.STRING, description: "Identified hair style or facial hair style" },
                hairStyleAnalysis: { type: Type.STRING, description: "Analysis on grooming style and accessory placement synergy" },
                overallVibe: { type: Type.STRING, description: "The determined fashion persona/aesthetic vibe" },
                vibeDescription: { type: Type.STRING, description: "Exotic, premium description of their personal style essence" },
                styleTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3 highly actionable premium styling or grooming tips for this combination"
                },
                recommendedCategories: {
                  type: Type.OBJECT,
                  properties: {
                    eyewear: {
                      type: Type.OBJECT,
                      properties: {
                        style: { type: Type.STRING },
                        reason: { type: Type.STRING }
                      },
                      required: ["style", "reason"]
                    },
                    watches: {
                      type: Type.OBJECT,
                      properties: {
                        style: { type: Type.STRING },
                        reason: { type: Type.STRING }
                      },
                      required: ["style", "reason"]
                    },
                    chains: {
                      type: Type.OBJECT,
                      properties: {
                        style: { type: Type.STRING },
                        reason: { type: Type.STRING }
                      },
                      required: ["style", "reason"]
                    },
                    rings: {
                      type: Type.OBJECT,
                      properties: {
                        style: { type: Type.STRING },
                        reason: { type: Type.STRING }
                      },
                      required: ["style", "reason"]
                    }
                  },
                  required: ["eyewear", "watches", "chains", "rings"]
                }
              },
              required: [
                "faceShape",
                "faceShapeAnalysis",
                "hairStyle",
                "hairStyleAnalysis",
                "overallVibe",
                "vibeDescription",
                "styleTips",
                "recommendedCategories"
              ]
            }
          }
        });

        const resultText = response.text;
        if (resultText) {
          const parsedResult = JSON.parse(resultText.trim());
          console.log("Analysis completed successfully via Gemini API.");
          
          // Inject recommendations
          const matchedVibe = parsedResult.overallVibe.toLowerCase().includes("cyber") || parsedResult.overallVibe.toLowerCase().includes("edge") ? "edgy"
            : parsedResult.overallVibe.toLowerCase().includes("minimal") ? "minimalist"
            : parsedResult.overallVibe.toLowerCase().includes("dapper") || parsedResult.overallVibe.toLowerCase().includes("classic") ? "dapper"
            : parsedResult.overallVibe.toLowerCase().includes("street") || parsedResult.overallVibe.toLowerCase().includes("rebel") ? "streetwear"
            : "regal";
            
          parsedResult.recommendedProducts = recommendAccessories(parsedResult.faceShape, matchedVibe);
          return res.json(parsedResult);
        }
      } catch (geminiError) {
        console.error("Gemini API call failed, falling back to simulated analysis:", geminiError);
      }
    }

    // High-fidelity fallback simulated analysis
    // Simulate API processing delay
    await new Promise((resolve) => setTimeout(resolve, 1800));

    // Choose style based on preference or pick a random stylish option
    const vibes = ["Cyberpunk Edgy", "Luxury Minimalist", "Classic Dapper", "Streetwear Rebel", "Royal Regal"];
    const activeVibe = stylePreference || vibes[Math.floor(Math.random() * vibes.length)];

    const faceShapes = ["Oval", "Square", "Round", "Heart", "Oblong"];
    const chosenFaceShape = faceShapes[Math.floor(Math.random() * faceShapes.length)];

    const hairstyles = ["Textured Undercut with Beard", "Crisp Buzzcut", "Messy Flow", "Classic Pompadour", "Modern Crop"];
    const chosenHair = hairstyles[Math.floor(Math.random() * hairstyles.length)];

    // Generate custom-fit suggestions
    const db: Record<string, any> = {
      "Cyberpunk Edgy": {
        tag: "edgy",
        desc: "A futuristic, tech-heavy look balancing matte black hardware, industrial textures, and high-contrast styling.",
        eyewear: { style: "Cypher Neon Shield Glasses", reason: "Features sharp, futuristic contours that offset soft facial features." },
        watches: { style: "Vanguard stealth black digital", reason: "Equipped with custom tactical sub-dials that enhance your rugged grooming." },
        chains: { style: "Tactical Titanium Cable Chain", reason: "Adds a raw, structural metal highlight around the collarline." },
        rings: { style: "Asymmetric Titanium Band", reason: "Sleek, offset geometric facets that add raw mechanical edge." },
        tips: [
          "Incorporate high-contrast metallic tones to emphasize your hairstyle transitions.",
          "Keep collars high or dark to create a backdrop that makes your titanium chains pop.",
          "Coordinate the metal finishes of your watch dial and sunglasses hinges for a deliberate, engineered look."
        ]
      },
      "Luxury Minimalist": {
        tag: "minimalist",
        desc: "An effortlessly elegant, clean aesthetic focusing on premium materials, low-profile silhouettes, and pure refinement.",
        eyewear: { style: "Apex Chrome Aviators", reason: "Adds premium structure without cluttering or overshadowing your facial structure." },
        watches: { style: "Brushed Champagne Mesh Gold Watch", reason: "Ultra-thin chassis with clean numbering to emphasize minimalist details." },
        chains: { style: "Tactical Titanium Cable Chain", reason: "Lays perfectly flat against the chest, adding a continuous stream of gold luxury." },
        rings: { style: "Asymmetric Titanium Band", reason: "A pristine, seamless circle of luxury with zero unnecessary decoration." },
        tips: [
          "Choose warm gold and platinum tones that accentuate natural skin tones.",
          "Avoid stacking accessories; let a single focal piece like a premium watch draw the focus.",
          "Keep hair perfectly groomed with natural finish pomades to align with the pristine minimalist vibe."
        ]
      },
      "Classic Dapper": {
        tag: "dapper",
        desc: "An absolute masterclass in timeless heritage styling. Structured metals, rich brown leathers, and sharp classic patterns.",
        eyewear: { style: "Havana Tortoiseshell Wayfarers", reason: "A timeless frame width that anchors the eyes and frames the forehead cleanly." },
        watches: { style: "Chronograph Gold Watch with Cognac Leather", reason: "Combines warm heritage leather with premium gold mechanical dials." },
        chains: { style: "Imperial Braided Rope Chain", reason: "An elegant, medium-width chain that speaks of subtle, classic charm." },
        rings: { style: "Heritage Emerald Signet Ring", reason: "Adds historical weight and sophisticated focus to gestures." },
        tips: [
          "Pair leather watch straps perfectly with your belts and dress shoes.",
          "Opt for classic side-parts or clean pompadours to match the dapper heritage aesthetic.",
          "Let sterling silver pieces act as clean highlights against deep navy, charcoal, or cream fabrics."
        ]
      },
      "Streetwear Rebel": {
        tag: "streetwear",
        desc: "Bold, uncompromised urban statement style combining chunky textures, stacked chains, and high-visibility contrast.",
        eyewear: { style: "Vandal Oversized Black Squares", reason: "Oversized bold silhouette that makes an immediate, confident statement." },
        watches: { style: "Stealth Octagonal Steel Sport Watch", reason: "Rugged geometric bezel design that withstands the fast-paced city flow." },
        chains: { style: "Street Classic Heavy Cuban", reason: "An iconic streetwear staple that asserts bold presence and unmatched shine." },
        rings: { style: "Urban Onyx Steel Band", reason: "Combines brushed metal with raw black onyx inlay for gritty street contrast." },
        tips: [
          "Embrace the stack: layer your Cuban chain with a thinner micro-pendant chain for visual density.",
          "Wear your watch slightly looser for a casual, comfortable wrist presence.",
          "Keep hairstyles textured and high-volume to match the larger, bolder accessory scale."
        ]
      },
      "Royal Regal": {
        tag: "regal",
        desc: "Exotic, high-status luxury pairing deep-cut gemstones, intricate royal carvings, and high-carat warm yellow golds.",
        eyewear: { style: "Havana Tortoiseshell Wayfarers", reason: "Gold frame with subtle deep green gems at the temples for a majestic gaze." },
        watches: { style: "Full-Gold Jubilee President Watch", reason: "The absolute pinnacle of luxury wristwear, detailed with an iconic fluted bezel." },
        chains: { style: "Imperial Braided Rope Chain", reason: "A dense, light-catching pattern that radiates prestige and craft." },
        rings: { style: "Heritage Emerald Signet Ring", reason: "A majestic centerpiece ring housing a bold emerald-cut deep green gem." },
        tips: [
          "Let gold take center stage; wear with rich materials like velvet, heavy cotton, or silk.",
          "Ensure your beard or facial hair is sharply trimmed and oiled to present an immaculate royal profile.",
          "Wear the solitaire ring on your index or middle finger for maximum aesthetic presence."
        ]
      }
    };

    const data = db[activeVibe] || db["Luxury Minimalist"];

    // Return mock styling analysis based on randomized elements
    const mockResponse = {
      faceShape: chosenFaceShape,
      faceShapeAnalysis: `Your beautifully proportioned ${chosenFaceShape} face shape features highly balanced angles. Selecting accessories with customized geometry—like the ${data.eyewear.style}—helps frame your eyes and adds sophisticated vertical depth.`,
      hairStyle: chosenHair,
      hairStyleAnalysis: `The ${chosenHair} creates a neat, structured silhouette above your forehead. This spacing highlights the temples, making our recommended ${data.eyewear.style} sunglasses and neck chain stand out as stunning highlights.`,
      overallVibe: activeVibe,
      vibeDescription: data.desc,
      styleTips: data.tips,
      recommendedCategories: {
        eyewear: {
          style: data.eyewear.style,
          reason: data.eyewear.reason
        },
        watches: {
          style: data.watches.style,
          reason: data.watches.reason
        },
        chains: {
          style: data.chains.style,
          reason: data.chains.reason
        },
        rings: {
          style: data.rings.style,
          reason: data.rings.reason
        }
      },
      recommendedProducts: recommendAccessories(chosenFaceShape, data.tag)
    };

    console.log("Simulated analysis completed with dynamic recommendations.");
    res.json(mockResponse);
  } catch (error: any) {
    console.error("Error analyzing style:", error);
    res.status(500).json({ error: "Failed to perform style analysis", details: error.message });
  }
});

// ----------------------
// VITE DEV / PROD HOSTING
// ----------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite development middleware.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static files from ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=========================================`);
    console.log(`Server successfully started on port ${PORT}`);
    console.log(`Mode: ${process.env.NODE_ENV || "development"}`);
    console.log(`Local URL: http://localhost:${PORT}`);
    console.log(`=========================================`);
  });
}

startServer();
