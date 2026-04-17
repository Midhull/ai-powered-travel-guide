import { getGeminiModel, cleanAndParseJSON } from "./genaiClient";
import { getSystemSettings } from "@/lib/settings";

export interface SafetyData {
  city: string;
  safety_score: number;
  health_score: number;
  alerts: {
    severity: "critical" | "warning" | "info";
    title: string;
    description: string;
    date: string;
  }[];
  health_advisories: {
    vaccinations: string[];
    diseases: string[];
    water_safety: string;
  };
  emergency_contacts: {
    police: string;
    ambulance: string;
    fire: string;
    embassy_info?: string;
  };
  facilities: {
    hospitals: { name: string; address: string }[];
    police_stations: { name: string; address: string }[];
    fire_stations: { name: string; address: string }[];
  };
  neighborhoods: {
    safe: string[];
    caution: string[];
  };
  safety_tips: string[];
  last_updated: string;
}

export const getCitySafetyData = async (city: string): Promise<SafetyData> => {
  const settings = getSystemSettings();
  // Search is vital for "real-time" safety/emergency info
  const { model, generationConfig } = await getGeminiModel({
    useSearch: settings.liveSafetyFeed,
    jsonMode: true
  });

  const prompt = `Generate an authoritative, real-time safety and emergency briefing for the city of "${city}".
    
    CRITICAL INSTRUCTIONS:
    1. Research the ACTUAL local emergency numbers for ${city} (Police, Ambulance, Fire).
    2. List 2-3 prominent physical facilities for each category: Hospitals, Police Stations, and Fire Stations in ${city} with their names and approximate addresses.
    3. Identify specific neighborhoods in ${city} by name.
    4. Provide accurate Embassy/Consulate location advice specific to ${city}.
    5. List 2-3 recent or active Safety Alerts (weather, political, transport) for ${city}.
    6. Provide Health Advisories including 2-3 specific vaccination recommendations or disease risks, and a water safety status for ${city}.

    Provide the intelligence in the following JSON format:
    {
      "city": "${city}",
      "safety_score": (number 1-100),
      "health_score": (number 1-100),
      "alerts": [
        {
          "severity": "critical" | "warning" | "info",
          "title": "Short Alert Title",
          "description": "Brief description of the alert",
          "date": "YYYY-MM-DD"
        }
      ],
      "health_advisories": {
        "vaccinations": ["Vaccine 1", "Vaccine 2"],
        "diseases": ["Risk 1", "Risk 2"],
        "water_safety": "Brief water safety advice"
      },
      "emergency_contacts": {
        "police": "the actual number",
        "ambulance": "the actual number",
        "fire": "the actual number",
        "embassy_info": "Specific location advice for embassies in ${city}"
      },
      "facilities": {
        "hospitals": [{"name": "Hospital Name", "address": "Approximate Address"}],
        "police_stations": [{"name": "Station Name", "address": "Approximate Address"}],
        "fire_stations": [{"name": "Station Name", "address": "Approximate Address"}]
      },
      "neighborhoods": {
        "safe": ["3 specific neighborhoods"],
        "caution": ["2 areas to be cautious"]
      },
      "safety_tips": ["3 practical tips"],
      "last_updated": "2026-01-07"
    }`;

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig
    });
    const response = await result.response;
    const content = response.text() || "{}";

    const data = cleanAndParseJSON(content);

    if (!data.city || !data.emergency_contacts) {
      throw new Error("Intelligence feed corrupted. Please re-engage.");
    }
    return data as SafetyData;
  } catch (error) {
    console.error("Safety Intelligence Debug:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Intelligence Link Error";
    throw new Error(errorMessage);
  }
};
