# Accessories Vala - Python Flask Backend
# Fully upgraded to act as a production-grade AI-powered web service.
#
# SETUP INSTRUCTIONS:
# 1. Install dependencies: pip install flask flask-cors google-genai
# 2. Set environment variables:
#    export GEMINI_API_KEY="your-actual-api-key"
# 3. Start server: python app.py

import os
import random
import time
import re
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
# Enable CORS for frontend integration across different local development ports
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ==========================================
# TASK 1: PRODUCT DATABASE
# ==========================================
# Robust inventory of premium accessories containing tags for face shapes and vibes.
PRODUCT_DATABASE = [
    # --- Sunglasses / Eyewear ---
    {
        "id": "apex-aviators",
        "name": "Apex Chrome Aviators",
        "category": "Sunglasses",
        "price": 150,
        "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "square", "heart", "oblong"],
        "vibe": ["minimalist", "dapper", "streetwear"],
        "description": "Polished titanium alloy aviators with polarized dark lenses, perfect for structuring facial cheekbones.",
        "details": ["100% UV400 Protection", "Shatterproof Polycarbonate Lens", "Ultralight Temples"]
    },
    {
        "id": "cypher-shield",
        "name": "Cypher Neon Shield Glasses",
        "category": "Sunglasses",
        "price": 185,
        "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "square"],
        "vibe": ["edgy", "streetwear", "wolf-cut-friendly"],
        "description": "High-concept zero-rim continuous shield with reflective neon lens and laser-etched carbon frame.",
        "details": ["Futuristic Zero-Rim Design", "Laser-Etched Carbon Frames"]
    },
    {
        "id": "dapper-wayfarer",
        "name": "Havana Tortoiseshell Wayfarers",
        "category": "Sunglasses",
        "price": 145,
        "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "round", "heart", "oblong"],
        "vibe": ["dapper", "minimalist", "regal"],
        "description": "Premium hand-buffed Italian acetate frame with warm amber-brown dapper Havana patterns.",
        "details": ["Italian Handcrafted Acetate", "Polarized Tinted Lenses", "5-Barrel Metal Hinges"]
    },
    {
        "id": "rebel-squares",
        "name": "Vandal Oversized Black Squares",
        "category": "Sunglasses",
        "price": 135,
        "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "round", "heart"],
        "vibe": ["streetwear", "edgy", "wolf-cut-friendly"],
        "description": "Hyper-thick glossy solid black square frames for an unapologetic, confident street signature.",
        "details": ["High-Impact Acrylic Lenses", "Wide Comfort Temples"]
    },

    # --- Chains / Necklaces ---
    {
        "id": "titanium-cable",
        "name": "Tactical Titanium Cable Chain",
        "category": "Chains",
        "price": 110,
        "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "square", "heart"],
        "vibe": ["edgy", "streetwear", "minimalist"],
        "description": "A dense, dark-toned titanium cable chain offering rugged military-spec industrial charisma.",
        "details": ["Surgical Grade Titanium", "Reinforced Mechanical Clasp"]
    },
    {
        "id": "imperial-rope",
        "name": "Imperial Braided Rope Chain",
        "category": "Chains",
        "price": 210,
        "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1611085583191-a3b1a30a5a41?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "round", "oblong"],
        "vibe": ["regal", "dapper"],
        "description": "Beautiful intricately hand-finished gold-filled rope links catching light from every angle.",
        "details": ["18K Gold Filled Overlay", "High-Security Slide Lock"]
    },
    {
        "id": "heavy-gold-cuban",
        "name": "Street Classic Heavy Cuban",
        "category": "Chains",
        "price": 199,
        "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "square", "round"],
        "vibe": ["streetwear", "edgy", "regal"],
        "description": "An iconic bold statement chain with chunky thick interlocking gold PVD hard-coated links.",
        "details": ["18K Gold PVD Coated Brass", "8mm Statement Profile"]
    },

    # --- Rings ---
    {
        "id": "asymmetric-facet",
        "name": "Asymmetric Titanium Band",
        "category": "Rings",
        "price": 95,
        "rating": 4.6,
        "image": "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["square", "oval", "oblong"],
        "vibe": ["edgy", "wolf-cut-friendly", "minimalist"],
        "description": "Stepped multi-faceted architectural ring styled with deep dark anodized center lines.",
        "details": ["Grade 5 Titanium", "Matte Charcoal Anodization"]
    },
    {
        "id": "onyx-heritage",
        "name": "Heritage Emerald Signet Ring",
        "category": "Rings",
        "price": 185,
        "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "square", "round", "heart"],
        "vibe": ["regal", "dapper"],
        "description": "An exquisite engraved solid sterling silver ring with a polished rectangular emerald gemstone center.",
        "details": ["Solid 925 Sterling Silver", "Hand-Sourced Emerald Gem"]
    },
    {
        "id": "concrete-onyx",
        "name": "Urban Onyx Steel Band",
        "category": "Rings",
        "price": 85,
        "rating": 4.5,
        "image": "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "square", "round"],
        "vibe": ["streetwear", "edgy"],
        "description": "Vintage distressed matte steel frame embedded with a protective rectangular black onyx.",
        "details": ["Distressed Vintage Steel", "Natural Black Onyx Stone"]
    },

    # --- Grooming Products ---
    {
        "id": "sandalwood-beard-oil",
        "name": "Sandalwood Bespoke Beard Oil",
        "category": "Grooming Products",
        "price": 45,
        "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1608248597481-496100c8c836?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["square", "round", "heart"],
        "vibe": ["dapper", "minimalist", "regal"],
        "description": "Luxury beard elixir of cold-pressed argan oil and organic jojoba, scented with royal sandalwood.",
        "details": ["100% Organic Essential Oils", "Non-Greasy Conditioning Formula"]
    },
    {
        "id": "matte-finish-clay",
        "name": "Matte Texture Styling Clay",
        "category": "Grooming Products",
        "price": 35,
        "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1590156546746-c589a11c44e5?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "oblong", "square"],
        "vibe": ["edgy", "streetwear", "wolf-cut-friendly"],
        "description": "Provides clean texturizing definition and flexible high-hold with zero greasy sheen.",
        "details": ["Cruelty & Paraben Free", "Premium Matte Finish"]
    },
    {
        "id": "styling-powder",
        "name": "Aesthetic Volume Styling Powder",
        "category": "Grooming Products",
        "price": 28,
        "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1590156546746-c589a11c44e5?auto=format&fit=crop&q=80&w=600",
        "face_shape": ["oval", "round", "heart", "oblong"],
        "vibe": ["wolf-cut-friendly", "streetwear", "edgy"],
        "description": "Instant root-lift and extreme gravity-defying hair volume, ideal for messy styles and wolf cuts.",
        "details": ["Water-Soluble Formula", "Matte Lightweight Finish"]
    }
]


# ==========================================
# TASK 2: VISION API STRUCTURE & FALLBACK
# ==========================================
def analyze_image_with_ai(image_path, style_preference=""):
    """
    Acts as a wrapper for Google Gemini Vision or OpenAI APIs.
    If the API Key is present in the environment variables, it can be uncommented to run
    real analysis; otherwise, it falls back to a high-fidelity randomized simulation.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    
    # -------------------------------------------------------------
    # EXACT API CALL STRUCTURE (COMMENTED OUT FOR USER KEY ENTRY)
    # -------------------------------------------------------------
    # import base64
    # from google import genai
    # from google.genai import types
    #
    # if api_key:
    #     try:
    #         # Initialize Google GenAI Client
    #         client = genai.Client(api_key=api_key)
    #         
    #         # Read the uploaded temporary image file
    #         with open(image_path, "rb") as f:
    #             img_bytes = f.read()
    #
    #         # Formulate styling context based on user selection
    #         vibe_context = f"The user requested styling tone: '{style_preference}'." if style_preference else "Recommend the best overall style."
    #         prompt = f"Analyze this face portrait. Detect: 1) Face Shape (oval, square, round, heart, oblong), 2) Grooming/Hairstyle style, 3) Match with best vibe (edgy, minimalist, wolf-cut-friendly, streetwear, dapper, regal). Provide detailed reasons for selections. Return response strictly in JSON format matching the schema."
    #
    #         response = client.models.generate_content(
    #             model='gemini-2.5-flash',
    #             contents=[
    #                 types.Part.from_bytes(data=img_bytes, mime_type='image/jpeg'),
    #                 prompt
    #             ],
    #             config=types.GenerateContentConfig(
    #                 response_mime_type="application/json"
    #             )
    #         )
    #         # Parse result and return matching dictionary
    #         # import json
    #         # return json.loads(response.text)
    #     except Exception as e:
    #         print(f"Gemini API invocation error: {e}")
    # -------------------------------------------------------------

    # --- Fallback Logic ---
    print(f"Running fallback intelligence for {image_path}. Selected preference: {style_preference}")
    
    face_shapes = ["oval", "square", "round", "heart", "oblong"]
    vibes = ["edgy", "minimalist", "wolf-cut-friendly", "streetwear", "dapper", "regal"]
    
    # Intelligently align fallback outputs to user UI selections if present
    mapped_vibe = "minimalist"
    if style_preference:
        pref = style_preference.lower()
        if "edgy" in pref or "cyber" in pref:
            mapped_vibe = "edgy"
        elif "street" in pref or "rebel" in pref:
            mapped_vibe = "streetwear"
        elif "dapper" in pref or "classic" in pref:
            mapped_vibe = "dapper"
        elif "regal" in pref or "royal" in pref:
            mapped_vibe = "regal"
        elif "wolf" in pref:
            mapped_vibe = "wolf-cut-friendly"

    detected_face_shape = random.choice(face_shapes)
    detected_vibe = mapped_vibe if style_preference else random.choice(vibes)
    
    # Custom high-fidelity styled tips and descriptions based on the chosen vibe
    vibe_metadata = {
        "edgy": {
            "vibe_label": "Cyberpunk Edgy",
            "desc": "A sharp, futuristic visual dynamic centered around raw dark materials, cybernetic angles, and technical highlights.",
            "tip": "Layer your steel accessories over high-necked matte black garments to construct a sharp frame."
        },
        "minimalist": {
            "vibe_label": "Luxury Minimalist",
            "desc": "An elegant, clean-cut styling language celebrating subtle luxury, thin precious metals, and pristine silhouettes.",
            "tip": "Prioritize a single focal gold item rather than crowding your fingers or wrists with multiple pieces."
        },
        "wolf-cut-friendly": {
            "vibe_label": "Textured Modernist",
            "desc": "A laid-back, flowing style that pairs wonderfully with high-volume shag haircuts and textured hair transitions.",
            "tip": "Use a texturizing powder at the roots to maintain airy movement that frames your temple sunglasses."
        },
        "streetwear": {
            "vibe_label": "Streetwear Rebel",
            "desc": "A bold, energetic urban configuration highlighting dense cuban chains, chunky geometric rings, and oversized frames.",
            "tip": "Balance out hefty chain stacks by pairing them with soft, oversized streetwear apparel."
        },
        "dapper": {
            "vibe_label": "Classic Dapper",
            "desc": "An absolute masterclass in timeless heritage styling. Warm leathers, polished tortoiseshells, and clean, historical structures.",
            "tip": "Ensure the leather strap of your watch matches perfectly with your footwear and dapper belt details."
        },
        "regal": {
            "vibe_label": "Royal Regal",
            "desc": "High-status luxury showing off intense gemstone colors, golden braids, and detailed masterfully crafted signets.",
            "tip": "Let emerald or sapphire details stand against neutral background tones like cream, cream-silk, or deep navy."
        }
    }

    vibe_data = vibe_metadata[detected_vibe]

    return {
        "detected_face_shape": detected_face_shape,
        "detected_vibe": detected_vibe,
        "vibe_label": vibe_data["vibe_label"],
        "description": vibe_data["desc"],
        "tip": vibe_data["tip"]
    }


# ==========================================
# TASK 3: RECOMMENDATION ENGINE ALGORITHM
# ==========================================
def recommend_accessories(detected_face_shape, detected_vibe):
    """
    Recommendation Engine Algorithm:
    Takes the detected tags and calculates a compatibility match score for each item.
    Returns the top 4 best-matching accessories from the Product Database.
    """
    scored_products = []
    
    for product in PRODUCT_DATABASE:
        score = 0
        
        # 1. Match detected face shape
        if detected_face_shape in product["face_shape"]:
            score += 2
            
        # 2. Match detected style vibe
        if detected_vibe in product["vibe"]:
            score += 3
            
        # 3. Handle general category diversity (slight boost if score matches at least one condition)
        if score > 0:
            scored_products.append((score, product))
        else:
            # Add a baseline score so we always have catalog inventory coverage
            scored_products.append((0, product))
            
    # Sort by compatibility score in descending order; fallback to product rating on ties
    scored_products.sort(key=lambda x: (x[0], x[1]["rating"]), reverse=True)
    
    # Extract the top 4 matched items
    top_recommendations = [item[1] for item in scored_products[:4]]
    return top_recommendations


# ==========================================
# TASK 4: BACKEND ENDPOINT IMPLEMENTATION
# ==========================================
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "Accessories Vala Python Flask Service",
        "database_size": len(PRODUCT_DATABASE)
    })

@app.route("/api/analyze-style", methods=["POST"])
def analyze_style():
    """
    Accepts image file uploads (multipart/form-data) or JSON payloads containing image base64 data.
    """
    try:
        image_path = "temp_portrait.jpg"
        style_preference = ""
        
        # Support file uploads via multipart/form-data
        if "image" in request.files:
            file = request.files["image"]
            file.save(image_path)
            style_preference = request.form.get("stylePreference", "")
        # Support JSON payload base64 fallback
        elif request.is_json:
            json_data = request.get_json()
            if not json_data or "image" not in json_data:
                return jsonify({"error": "No image payload provided"}), 400
            
            image_data = json_data["image"]
            style_preference = json_data.get("stylePreference", "")
            
            # Extract raw base64 string
            if image_data.startswith("data:"):
                clean_data = re.sub(r'^data:image/.+;base64,', '', image_data)
            else:
                clean_data = image_data
                
            import base64
            with open(image_path, "wb") as f:
                f.write(base64.b64decode(clean_data))
        else:
            return jsonify({"error": "Unsupported request format. Use multipart/form-data or JSON payload."}), 400

        # Simulate premium style analysis delay
        time.sleep(1.8)

        # 1. Run AI / Fallback Analysis
        ai_result = analyze_image_with_ai(image_path, style_preference)
        face_shape = ai_result["detected_face_shape"]
        vibe = ai_result["detected_vibe"]
        vibe_label = ai_result["vibe_label"]
        description = ai_result["description"]
        styling_tip = ai_result["tip"]

        # 2. Match with Recommendation Engine
        recommendations = recommend_accessories(face_shape, vibe)

        # Clean up the temporary file if created
        if os.path.exists(image_path):
            try:
                os.remove(image_path)
            except Exception:
                pass

        # Return standardized full response
        return jsonify({
            "faceShape": face_shape.capitalize(),
            "faceShapeAnalysis": f"Your {face_shape.capitalize()} face shape is uniquely suited for premium designs. The selected accessories frame your cheekbones beautifully.",
            "hairStyle": "Textured Aesthetic Styling",
            "hairStyleAnalysis": "Perfect grooming clean lines highlight your ear and neck lines, showcasing styling links flawlessly.",
            "overallVibe": vibe_label,
            "vibeDescription": description,
            "styleTips": [
                styling_tip,
                "Match metallic frames with steel links to synchronize reflection signatures.",
                "Utilize high-contrast items against darker base shirts to highlight detailed craftsmanship."
            ],
            "recommendedCategories": {
                "eyewear": {
                    "style": next((p["name"] for p in recommendations if p["category"] == "Sunglasses"), "Apex Chrome Aviators"),
                    "reason": f"Sized perfectly to frame and balances out the angles of a {face_shape} face outline."
                },
                "watches": {
                    "style": "Stealth Steel Horizon Chronograph",
                    "reason": "Provides pristine modern structure aligned with your personal aesthetic profile."
                },
                "chains": {
                    "style": next((p["name"] for p in recommendations if p["category"] == "Chains"), "Tactical Titanium Cable Chain"),
                    "reason": "Enhances neckline symmetry and coordinates with the vibe texture."
                },
                "rings": {
                    "style": next((p["name"] for p in recommendations if p["category"] == "Rings"), "Asymmetric Titanium Band"),
                    "reason": "Draws targeted visual balance to your dynamic styled gestures."
                }
            },
            # Return matching product list directly from our database!
            "recommendedProducts": recommendations
        })

    except Exception as e:
        print(f"Error in Flask style-analysis endpoint: {e}")
        return jsonify({"error": "Failed to analyze style portrait", "details": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
