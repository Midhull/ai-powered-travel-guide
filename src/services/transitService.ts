import { getGeminiModel, cleanAndParseJSON } from "./genaiClient";

export interface TransitIntel {
  city: string;
  transport_cards: {
    name: string;
    cost: string;
    where_to_buy: string;
    benefits: string[];
  }[];
  best_apps: {
    name: string;
    purpose: string;
    link_hint: string;
  }[];
  pricing_tips: string[];
  airport_transfer: {
    method: string;
    estimated_cost: string;
    duration: string;
  }[];
}

export interface FlightOption {
  airline: string;
  flight_number: string;
  departure_time: string;
  duration: string;
  price_estimate: string;
  stopovers: string;
}

export interface FlightIntel {
  route: string;
  best_booking_window: string;
  average_price_range: string;
  key_airlines: string[];
  pro_tips: string[];
  live_ticket_estimates: FlightOption[];
}

export const getTransitIntelligence = async (city: string): Promise<TransitIntel> => {
  // Use search to get real latest data
  const { model, generationConfig } = await getGeminiModel({ useSearch: true, jsonMode: true });

  const prompt = `Provide a comprehensive transit and ticketing intelligence report for the city of "${city}".
    Include details about public transport cards (like Octopus, Suica, Oyster), the best apps for navigation/ticketing, 
    pricing tips, and airport transfer options.
    
    Return the data as a JSON object:
    {
      "city": "${city}",
      "transport_cards": [
        { "name": "Card Name", "cost": "Cost/Initial Deposit", "where_to_buy": "Location", "benefits": ["Benefit 1", "Benefit 2"] }
      ],
      "best_apps": [
        { "name": "App Name", "purpose": "Ticketing/Navigation", "link_hint": "App Store/Play Store" }
      ],
      "pricing_tips": ["Tip 1", "Tip 2"],
      "airport_transfer": [
        { "method": "Train/Bus/Taxi", "estimated_cost": "Cost range", "duration": "Duration in minutes" }
      ]
    }`;

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig
    });
    const response = await result.response;
    const content = response.text() || "{}";
    return cleanAndParseJSON(content) as TransitIntel;
  } catch (error) {
    console.error("Transit Intel Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Transit intelligence link severed.";
    throw new Error(errorMessage);
  }
};

export const getFlightIntelligence = async (origin: string, destination: string): Promise<FlightIntel> => {
  // Use search for live flight estimates
  const { model, generationConfig } = await getGeminiModel({ useSearch: true, jsonMode: true });

  const prompt = `Provide flight planning intelligence for the route from "${origin}" to "${destination}".
    Include the best time to book, expected price ranges, major airlines operating this route, and pro-tips for finding the best tickets.
    
    CRITICAL: Search for CURRENT flight prices for this week/month to provide representative "Live Ticket Estimates".
    
    Return the data as a JSON object:
    {
      "route": "${origin} to ${destination}",
      "best_booking_window": "Days/Months in advance",
      "average_price_range": "e.g. $400 - $800",
      "key_airlines": ["Airlines"],
      "pro_tips": ["Tip 1", "Tip 2"],
      "live_ticket_estimates": [
        {
          "airline": "Airline Name",
          "flight_number": "XX123",
          "departure_time": "e.g. 10:30 AM",
          "duration": "e.g. 8h 20m",
          "price_estimate": "e.g. $540",
          "stopovers": "Non-stop / 1 Stop in NYC"
        }
      ]
    }`;

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig
    });
    const response = await result.response;
    const content = response.text() || "{}";
    return cleanAndParseJSON(content) as FlightIntel;
  } catch (error) {
    console.error("Flight Intel Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Flight intelligence link severed.";
    throw new Error(errorMessage);
  }
};

