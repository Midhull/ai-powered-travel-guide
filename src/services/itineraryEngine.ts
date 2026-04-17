import { ItineraryGenerationRequest, ItineraryResponse, ItineraryDay, ItineraryCard } from "../types/itinerary";
import { getGeminiModel, cleanAndParseJSON, withRetry } from "./genaiClient";

// Gemini-powered itinerary engine
export const generateItinerary = async (request: ItineraryGenerationRequest): Promise<ItineraryResponse> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
    throw new Error("No Gemini API Key found. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  const systemPrompt = `
      You are an expert AI Travel Planner. Your goal is to generate high-fidelity, professional travel itineraries in JSON format based on structured input.
      
      CORE RULES:
      1. RETURN ONLY VALID JSON. No conversational text, no explanations, no citations (like [1], [2]).
      2. REAL LOCATIONS: Always use real, specific POIs (restaurants, museums, etc.).
      3. SEARCH GROUNDING: Use search tools to find current weather and authentic hidden gems.
      4. GOOGLE MAPS READY: Provide specific 'place_name' and 'vicinity' for every card.
      5. THEME ALIGNMENT: Match the user's budget (Budget/Mid-range/Luxury) and pace (Relaxed/Balanced/Packed).
      6. DESTINATION DISCOVERY: If input is broad (e.g. "Beaches in Thailand"), pick ONE top destination (e.g. "Krabi") and plan for it.

      SCHEMA SUMMARY:
      - meta: { destination_cities, total_days, budget_summary: { currency, estimated_total, breakdown }, destination_insights: { current_weather, transit_suggestions: [{ title, description, icon_type }] } }
      - itinerary: [{ day, day_label, weather, cards: [{ type, title, description, time_slot, location: { name, lat, lng }, travel_logic, cost_level, google_metadata: { place_name, vicinity } }] }]
      - hidden_gems: [{ title, description, type, best_time }]
      - map_sync: { center, markers }

      
      REQUIRED JSON SCHEMA:
      {
        "meta": {
          "planner_mode": "card-driven",
          "destination_cities": ["string"],
          "total_days": number,
          "generated_at": "ISO-8601 string",
          "confidence_score": number,
          "theme_applied": {
             "mode": "string",
             "card_style": "string"
          },
          "budget_summary": {
            "currency": "string",
            "estimated_total": number,
            "breakdown": {
              "accommodation": number,
              "food": number,
              "transport": number,
              "activities": number
            }
          },
          "destination_insights": {
            "current_weather": {
                "temp": "string",
                "condition": "string",
                "humidity": "string",
                "wind": "string"
            },
            "currency_conversion": {
                "source": "USD",
                "target": "string",
                "rate": "string"
            },
            "local_phrase": {
                "phrase": "string",
                "meaning": "string"
            },
            "transit_suggestions": [
              {
                "title": "string",
                "description": "string",
                "icon_type": "card" | "train" | "plane" | "app" | "hack",
                "action_url": "string (Optional URL to booking/info)"
              }
            ]
          }
        },
        "itinerary": [
          {
            "day": number,
            "date": "YYYY-MM-DD",
            "city": "string",
            "day_label": "string",
            "weather": {
              "temp": "string",
              "condition": "string",
              "description": "string"
            },
            "cards": [
              {
                "card_instance_id": "string",
                "source_card_id": "string",
                "type": "sightseeing" | "food" | "experience" | "rest" | "travel",
                "title": "string",
                "description": "string",
                "time_slot": { "start": "HH:MM", "end": "HH:MM" },
                "location": { "name": "string", "lat": number, "lng": number },
                "travel_logic": { "from_previous_minutes": number, "mode": "walk" | "cab" | "public" },
                "cost_level": "₹" | "₹₹" | "₹₹₹",
                "fatigue_level": "low" | "medium" | "high",
                "is_user_selected": boolean,
                "image_search_tag": "string",
                "image_url": "string (Leave empty)",
                "google_metadata": {
                    "place_name": "string (Official Name)",
                    "vicinity": "string (Neighborhood/Street)"
                }
              }
            ]
          }
        ],
        "hidden_gems": [
          {
            "id": "string",
            "title": "string",
            "type": "nature" | "food" | "culture" | "secret" | "viewpoint",
            "description": "string",
            "best_time": "string",
            "cost_level": "free" | "low" | "medium",
            "crowd_level": "very low" | "low" | "moderate",
            "map_hint": "string",
            "tags": ["string"]
          }
        ],
        "map_sync": {
           "center": { "lat": number, "lng": number },
           "markers": [],
           "routing_strategy": "string"
        }
      }
    `;

  // Enable search grounding ONLY if we need fresh data, otherwise prioritize speed
  const { model, generationConfig } = await getGeminiModel({
    useSearch: !!request.trip_context.start_date, // Only search if dates are specific
    jsonMode: true,
    systemInstruction: systemPrompt
  });

  try {
    const userPrompt = `
      INPUT STATE (JSON):
      ${JSON.stringify(request, null, 2)}
      
      Generate the itinerary in JSON format.
    `;

    const result = await withRetry(() => model.generateContent({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig
    }));
    const response = await result.response;
    
    // Check for safety blocks
    if (response.candidates?.[0]?.finishReason === "SAFETY") {
      console.error("Gemini Safety Block details:", JSON.stringify(response.promptFeedback, null, 2));
      throw new Error("Gemini blocked the itinerary generation due to safety filters. Try simplifying your request.");
    }

    const content = response.text();

    if (!content) {
      console.error("Empty response from Gemini. Result:", JSON.stringify(result, null, 2));
      throw new Error("No content received from Gemini. This might be due to a model error or high demand.");
    }

    try {
      const parsed = cleanAndParseJSON(content) as ItineraryResponse;

      // Post-process: Geocode locations to ensure "Respected" coordinates
      if (typeof window !== 'undefined' && (window as any).google?.maps?.places) {
        try {
          const service = new google.maps.places.PlacesService(document.createElement('div'));
          const enrichmentPromises: Promise<void>[] = [];

          parsed.itinerary.forEach(day => {
            day.cards.forEach(card => {
              const promise = new Promise<void>((resolve) => {
                const query = card.google_metadata?.place_name
                  ? `${card.google_metadata.place_name}, ${card.google_metadata.vicinity}`
                  : `${card.location.name}, ${day.city}`;

                service.textSearch({
                  query: query,
                  location: card.location.lat !== 0 ? new google.maps.LatLng(card.location.lat, card.location.lng) : undefined,
                  radius: 5000
                }, (results, status) => {
                  if (status === google.maps.places.PlacesServiceStatus.OK && results?.[0]) {
                    const result = results[0];
                    if (result.geometry?.location) {
                      card.location.lat = result.geometry.location.lat();
                      card.location.lng = result.geometry.location.lng();
                    }
                    if (result.photos?.[0]) {
                      card.image_url = result.photos[0].getUrl({ maxWidth: 1200, maxHeight: 800 });
                    }
                  }
                  resolve();
                });
              });
              enrichmentPromises.push(promise);
            });
          });

          // Run all geocoding requests in parallel
          await Promise.all(enrichmentPromises);

          if (parsed.itinerary.length > 0 && parsed.itinerary[0].cards.length > 0) {
            const firstLoc = parsed.itinerary[0].cards[0].location;
            if (firstLoc.lat !== 0) {
              parsed.map_sync.center = { lat: firstLoc.lat, lng: firstLoc.lng };
            }
          }
        } catch (geoError) {
          console.warn("Coordinate resolution failed, falling back to AI values:", geoError);
        }
      }

      return parsed;
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Content:", content);
      throw new Error("Failed to parse AI response. Please try again.");
    }

  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    if (error.message.toLowerCase().includes("api key")) {
      throw new Error("Invalid API Key. Please check your .env file for VITE_GEMINI_API_KEY.");
    }
    throw new Error(error.message || "Failed to generate itinerary.");
  }
};



