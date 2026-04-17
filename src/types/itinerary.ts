
export type Pace = "slow" | "balanced" | "fast";
export type Budget = "low" | "medium" | "luxury";
export type ThemeMode = "light" | "dark";
export type CardStyle = "glass" | "minimal" | "solid";

export interface TripContext {
    cities: string[];
    start_date: string;
    end_date: string;
    travelers: {
        adults: number;
        children: number;
    };
    pace: Pace;
    budget: Budget;
}

export interface SelectedCard {
    card_id: string;
    city: string;
    type: "sightseeing" | "food" | "experience" | "rest" | "travel";
    poi_name: string;
    lat: number;
    lng: number;
    duration_minutes: number;
    priority: "must" | "optional";
}

export interface UIContext {
    theme_mode: ThemeMode;
    primary_color: string;
    card_style: CardStyle;
    font_tone: "modern" | "classy";
}

export interface ItineraryGenerationRequest {
    trip_context: TripContext;
    selected_cards: SelectedCard[];
    ui_context: UIContext;
}

export interface TimeSlot {
    start: string;
    end: string;
}

export interface Location {
    name: string;
    lat: number;
    lng: number;
}

export interface TravelLogic {
    from_previous_minutes: number;
    mode: "walk" | "cab" | "public";
}

export interface ItineraryCard {
    card_instance_id: string;
    source_card_id: string;
    type: "sightseeing" | "food" | "experience" | "rest" | "travel";
    title: string;
    description: string;
    time_slot: TimeSlot;
    location: Location;
    travel_logic: TravelLogic;
    cost_level: "₹" | "₹₹" | "₹₹₹";
    fatigue_level: "low" | "medium" | "high";
    is_user_selected: boolean;
    image_search_tag: string;
    image_url: string;
    google_metadata: {
        place_name: string;
        vicinity: string;
    };
}

export interface ItineraryDay {
    day: number;
    date: string;
    city: string;
    day_label: string;
    weather: {
        temp: string;
        condition: string;
        description: string;
    };
    cards: ItineraryCard[];
}

export interface HiddenGem {
    id: string;
    title: string;
    type: "nature" | "food" | "culture" | "secret" | "viewpoint";
    description: string;
    best_time: string;
    cost_level: "free" | "low" | "medium";
    crowd_level: "very low" | "low" | "moderate";
    map_hint: string;
    tags: string[];
}

export interface ItineraryResponse {
    meta: {
        planner_mode: string;
        destination_cities: string[];
        total_days: number;
        generated_at: string;
        confidence_score: number;
        theme_applied: {
            mode: string;
            card_style: string;
        };
        budget_summary: {
            currency: string;
            estimated_total: number;
            breakdown: {
                accommodation: number;
                food: number;
                transport: number;
                activities: number;
            };
        };
        destination_insights: {
            current_weather: {
                temp: string;
                condition: string;
                humidity: string;
                wind: string;
            };
            currency_conversion: {
                source: string;
                target: string;
                rate: string;
            };
            local_phrase: {
                phrase: string;
                meaning: string;
            };
            transit_suggestions?: {
                title: string;
                description: string;
                icon_type: "card" | "train" | "plane" | "app" | "hack";
                action_url?: string;
            }[];
        };
    };
    itinerary: ItineraryDay[];
    hidden_gems: HiddenGem[];
    map_sync: {
        center: { lat: number; lng: number };
        markers: {
            card_instance_id: string;
            lat: number;
            lng: number;
            sequence: number;
        }[];
        routing_strategy: string;
    };
}
