import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { format, addDays } from "date-fns";
import { Calendar as CalendarIcon, MapPin, Users, Wallet, Activity, ArrowRight, Loader2, Sparkles, Coffee, Camera, Landmark, Car, Sun, Cloud, CreditCard, Palette, Music, ShoppingBag, BookOpen, HeartHandshake, UtensilsCrossed, Compass, Heart, Clock, Map, Zap, Train, Plane, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateItinerary } from "@/services/itineraryEngine";
import GoogleMapView from "@/components/GoogleMapView";
import { useJsApiLoader } from "@react-google-maps/api";
import PlaceImage from "@/components/PlaceImage";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const steps = [
    { id: 1, title: "Where & When", icon: MapPin },
    { id: 2, title: "Travelers & Budget", icon: Users },
    { id: 3, title: "Interests", icon: Sparkles },
];

const interests = [
    { id: "sightseeing", label: "Sightseeing", icon: Landmark },
    { id: "food", label: "Food & Dining", icon: Coffee },
    { id: "experience", label: "Experiences", icon: Camera },
    { id: "nature", label: "Nature & Outdoors", icon: Sun },
    { id: "culture", label: "Art & Culture", icon: Palette },
    { id: "nightlife", label: "Nightlife", icon: Music },
    { id: "shopping", label: "Shopping", icon: ShoppingBag },
    { id: "adventure", label: "Adventure Sports", icon: Car },
    { id: "relaxation", label: "Relaxation", icon: Cloud },
    { id: "history", label: "History", icon: BookOpen },
    { id: "local_culture", label: "Local Culture", icon: HeartHandshake },
    { id: "fine_dining", label: "Fine Dining", icon: UtensilsCrossed },
];

const Itineraries = () => {
    const { user } = useAuth();
    const { isLoaded: isGoogleMapsLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries: ['places']
    });

    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<ItineraryResponse | null>(null);

    const [tripContext, setTripContext] = useState<TripContext>({
        cities: ["Paris"],
        start_date: format(new Date(), "yyyy-MM-dd"),
        end_date: format(addDays(new Date(), 3), "yyyy-MM-dd"),
        travelers: { adults: 2, children: 0 },
        pace: "balanced",
        budget: "medium",
    });

    const [selectedInterests, setSelectedInterests] = useState<string[]>(["sightseeing", "food"]);
    const [startDate, setStartDate] = useState<Date | undefined>(new Date());
    const [endDate, setEndDate] = useState<Date | undefined>(addDays(new Date(), 3));

    const [error, setError] = useState<string | null>(null);
    const [focusedLocation, setFocusedLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [gemsUnlocked, setGemsUnlocked] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    // Handle automatic generation if a destination is passed via state
    useEffect(() => {
        const state = location.state as { autoGenerate?: string };
        if (state?.autoGenerate && !result && !isLoading) {
            setTripContext(prev => ({ ...prev, cities: [state.autoGenerate!] }));
            // Set a small timeout to ensure state update is processed or use local variables
            const triggerAuto = async () => {
                // Wait for Maps to be ready for extraction
                if (!isGoogleMapsLoaded) {
                    // Try again in 500ms if maps aren't ready yet
                    setTimeout(triggerAuto, 500);
                    return;
                }

                setIsLoading(true);
                try {
                    const response = await generateItinerary({
                        trip_context: {
                            ...tripContext,
                            cities: [state.autoGenerate!],
                            start_date: startDate ? format(startDate, "yyyy-MM-dd") : tripContext.start_date,
                            end_date: endDate ? format(endDate, "yyyy-MM-dd") : tripContext.end_date,
                        },
                        selected_cards: selectedInterests.map(id => ({
                            card_id: id,
                            city: state.autoGenerate!,
                            type: id as any,
                            poi_name: "Generic Interest",
                            lat: 0,
                            lng: 0,
                            duration_minutes: 60,
                            priority: "must"
                        })),
                        ui_context: {
                            theme_mode: "light",
                            primary_color: "#0ea5e9",
                            card_style: "glass",
                            font_tone: "modern"
                        }
                    });
                    setResult(response);
                } catch (err: any) {
                    setError(err.message || "Failed to auto-generate itinerary.");
                } finally {
                    setIsLoading(false);
                }
            };
            triggerAuto();
            // Clear location state to prevent re-triggering on refresh if possible
            // (Note: window.history.replaceState can be used if needed)
        }
    }, [location.state, isGoogleMapsLoaded, result, isLoading]);

    const handlePinClick = (lat: number, lng: number, title?: string) => {
        setFocusedLocation({ lat, lng });
        
        // Open in external Google Maps as well for real-time navigation/full info
        const query = title ? encodeURIComponent(title) : `${lat},${lng}`;
        window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');

        // Scroll to map for mobile
        if (window.innerWidth < 1024) {
            document.getElementById('itinerary-map')?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleGenerate = async () => {
        if (!isGoogleMapsLoaded) {
            toast.error("Still loading map data... Please wait a second.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const uiContext: UIContext = {
                theme_mode: "light",
                primary_color: "#0ea5e9",
                card_style: "glass",
                font_tone: "modern"
            };

            const response = await generateItinerary({
                trip_context: {
                    ...tripContext,
                    start_date: startDate ? format(startDate, "yyyy-MM-dd") : tripContext.start_date,
                    end_date: endDate ? format(endDate, "yyyy-MM-dd") : tripContext.end_date,
                },
                selected_cards: selectedInterests.map((id, index) => ({
                    card_id: id,
                    city: tripContext.cities[0],
                    type: id as any,
                    poi_name: "Generic Interest",
                    lat: 0,
                    lng: 0,
                    duration_minutes: 60,
                    priority: "must"
                })),
                ui_context: uiContext
            });
            setResult(response);

            // AUTO-SAVE to Supabase: Store "what the user thinks" and the details
            if (user) {
                const { error: saveError } = await supabase
                    .from('itineraries')
                    .insert({
                        user_id: user.id,
                        destination: tripContext.cities[0],
                        start_date: startDate ? format(startDate, "yyyy-MM-dd") : tripContext.start_date,
                        end_date: endDate ? format(endDate, "yyyy-MM-dd") : tripContext.end_date,
                        budget_level: tripContext.budget,
                        travel_pace: tripContext.pace,
                        full_data: response
                    });

                if (saveError) {
                    console.error("Failed to save itinerary to DB:", saveError);
                } else {
                    toast.success("Itinerary saved to your cloud profile!");
                }

                // Log the interaction (User's interests)
                await supabase.from('user_logs').insert({
                    user_id: user.id,
                    event_type: 'generate_itinerary',
                    content: `User generated trip for ${tripContext.cities[0]}`,
                    metadata: { interests: selectedInterests, budget: tripContext.budget }
                });
            }
        } catch (err: any) {
            console.error("Failed to generate", err);
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const nextStep = () => setStep(s => Math.min(s + 1, 3));
    const prevStep = () => {
        if (step === 1) {
            navigate(-1);
        } else {
            setStep(s => s - 1);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };

    if (result) {
        return (
            <div className="min-h-screen bg-background">
                <Navigation />
                <div className="container mx-auto px-4 py-24">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mb-8 flex items-center justify-between"
                    >
                        <div>
                            <h1 className="font-display text-3xl font-bold mb-2">Your Perfect Trip to {result.meta.destination_cities.join(", ")}</h1>
                            <div className="flex gap-2">
                                <Badge variant="outline" className="text-primary border-primary/20">{result.meta.total_days} Days</Badge>
                                <Badge variant="outline" className="capitalize">{tripContext.budget} Budget</Badge>
                                <Badge variant="outline" className="capitalize">{tripContext.pace} Pace</Badge>
                            </div>
                        </div>
                        <Button variant="outline" onClick={() => setResult(null)}>Create New</Button>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column: Itinerary List */}
                        <div className="lg:col-span-2 space-y-8">
                            {result.itinerary.map((day, idx) => (
                                <motion.div
                                    key={day.date}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="border rounded-2xl overflow-hidden bg-card/30 backdrop-blur-sm"
                                >
                                    <div className="bg-primary/5 p-4 border-b">
                                        <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                                                {day.day}
                                            </div>
                                            {day.day_label}
                                            <div className="ml-auto flex items-center gap-4">
                                                {day.weather && (
                                                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-semibold">
                                                        {day.weather.condition === "Sunny" ? <Sun className="w-3 h-3" /> : <Cloud className="w-3 h-3" />}
                                                        {day.weather.temp} • {day.weather.condition}
                                                    </div>
                                                )}
                                                <span className="text-sm font-normal text-muted-foreground">{format(new Date(day.date), "EEE, MMM d")}</span>
                                            </div>
                                        </h3>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        {day.cards.map((card, i) => (
                                            <div key={card.card_instance_id} className="relative pl-8 md:pl-0">
                                                {/* Timeline Connector for Mobile */}
                                                <div className="absolute left-3.5 top-0 bottom-0 w-0.5 bg-border md:hidden" />

                                                <div className="group flex flex-col md:flex-row gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                                                    {/* Time */}
                                                    <div className="flex md:flex-col items-center gap-2 md:w-24 shrink-0 text-sm font-medium text-muted-foreground">
                                                        <div className="w-2 h-2 rounded-full bg-primary md:hidden relative z-10" />
                                                        <span>{card.time_slot.start}</span>
                                                        <span className="md:hidden">-</span>
                                                        <span className="text-xs opacity-70">{card.time_slot.end}</span>
                                                    </div>

                                                    {/* Content Container */}
                                                    <div className="flex flex-col md:flex-row gap-6 p-4">
                                                        {/* Dynamic Image */}
                                                        <PlaceImage
                                                            placeName={card.image_search_tag || `${card.location.name} ${card.title}`}
                                                            imageUrl={card.image_url}
                                                            type={card.type}
                                                            isApiLoaded={isGoogleMapsLoaded}
                                                        />

                                                        {/* Text and Details */}
                                                        <div className="flex-1 flex flex-col justify-center">
                                                            <div className="flex items-start justify-between mb-3">
                                                                <div>
                                                                    <h4 className="font-display font-bold text-xl mb-1">{card.title}</h4>
                                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                        <MapPin className="w-3 h-3" />
                                                                        {card.location.name}
                                                                    </div>
                                                                </div>
                                                                <div className="text-xs font-medium px-2 py-1 rounded bg-secondary text-secondary-foreground flex items-center gap-1">
                                                                    {card.travel_logic.mode === "walk" ? "🚶" : "🚕"} {card.travel_logic.from_previous_minutes}m
                                                                </div>
                                                            </div>

                                                            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 md:line-clamp-3 mb-4">
                                                                {card.description}
                                                            </p>

                                                            <div className="flex flex-wrap items-center gap-4 mt-auto pt-4 border-t border-primary/5">
                                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-primary/5 px-2 py-1 rounded-md">
                                                                    <Wallet className="w-3 h-3 text-primary" />
                                                                    <span>{card.cost_level}</span>
                                                                </div>
                                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-primary/5 px-2 py-1 rounded-md">
                                                                    <Activity className="w-3 h-3 text-primary" />
                                                                    <span className="capitalize">{card.fatigue_level} Energy</span>
                                                                </div>
                                                                <button
                                                                    onClick={() => handlePinClick(card.location.lat, card.location.lng, card.title)}
                                                                    className="ml-auto text-[11px] font-bold text-primary hover:text-primary-foreground hover:bg-primary transition-all duration-300 flex items-center gap-1.5 bg-primary/10 px-4 py-2 rounded-full border border-primary/20"
                                                                >
                                                                    <MapPin className="w-3 h-3" /> Pin on Maps
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Right Column: Sticky Sidebar with Map & Budget */}
                        <div className="hidden lg:block lg:col-span-1 space-y-8">
                            <div className="sticky top-24 space-y-6">
                                {/* Budget Summary Card */}
                                {result.meta.budget_summary && (
                                    <div className="p-6 rounded-3xl bg-card border shadow-xl border-white/10 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
                                        <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                                                <CreditCard className="text-primary w-5 h-5" />
                                            </div>
                                            Smart Budget Tracker
                                        </h3>

                                        <div className="space-y-6">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Estimated Total Trip Cost</span>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-3xl font-bold text-primary">
                                                        {result.meta.budget_summary.currency} {result.meta.budget_summary.estimated_total.toLocaleString()}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">({tripContext.budget} level)</span>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                                                    <span>Spending Categories</span>
                                                    <span className="text-primary italic">Best Estimates</span>
                                                </div>
                                                <div className="h-3 w-full bg-secondary/50 rounded-full overflow-hidden flex gap-0.5">
                                                    <div className="h-full bg-blue-500/80 hover:bg-blue-500 transition-colors" style={{ width: `${(result.meta.budget_summary.breakdown.accommodation / result.meta.budget_summary.estimated_total) * 100}%` }} title="Accommodation" />
                                                    <div className="h-full bg-green-500/80 hover:bg-green-500 transition-colors" style={{ width: `${(result.meta.budget_summary.breakdown.food / result.meta.budget_summary.estimated_total) * 100}%` }} title="Food" />
                                                    <div className="h-full bg-primary/80 hover:bg-primary transition-colors" style={{ width: `${(result.meta.budget_summary.breakdown.transport / result.meta.budget_summary.estimated_total) * 100}%` }} title="Transport" />
                                                    <div className="h-full bg-orange-500/80 hover:bg-orange-500 transition-colors" style={{ width: `${(result.meta.budget_summary.breakdown.activities / result.meta.budget_summary.estimated_total) * 100}%` }} title="Activities" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                                                <div className="flex items-center justify-between p-2 rounded-lg bg-blue-500/5 border border-blue-500/10">
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500" /> Stays</div>
                                                    <span className="font-bold opacity-70">{Math.round((result.meta.budget_summary.breakdown.accommodation / result.meta.budget_summary.estimated_total) * 100)}%</span>
                                                </div>
                                                <div className="flex items-center justify-between p-2 rounded-lg bg-green-500/5 border border-green-500/10">
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500" /> Dine</div>
                                                    <span className="font-bold opacity-70">{Math.round((result.meta.budget_summary.breakdown.food / result.meta.budget_summary.estimated_total) * 100)}%</span>
                                                </div>
                                                <div className="flex items-center justify-between p-2 rounded-lg bg-primary/5 border border-primary/10">
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-primary" /> Commute</div>
                                                    <span className="font-bold opacity-70">{Math.round((result.meta.budget_summary.breakdown.transport / result.meta.budget_summary.estimated_total) * 100)}%</span>
                                                </div>
                                                <div className="flex items-center justify-between p-2 rounded-lg bg-orange-500/5 border border-orange-500/10">
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500" /> Fun</div>
                                                    <span className="font-bold opacity-70">{Math.round((result.meta.budget_summary.breakdown.activities / result.meta.budget_summary.estimated_total) * 100)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {result.hidden_gems && result.hidden_gems.length > 0 && (
                                    <div className="glass-panel-strong rounded-3xl p-6 md:p-8 border border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.1)] relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-700">
                                            <Sparkles className="w-16 h-16 text-emerald-500" />
                                        </div>

                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                <Compass className="w-5 h-5 text-emerald-500" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-display font-bold text-foreground">Local Hidden Gems</h3>
                                                <p className="text-[10px] text-emerald-500/70 uppercase tracking-widest font-bold">Discovered by WandrAI Agents</p>
                                            </div>
                                        </div>

                                        {!gemsUnlocked ? (
                                            <div className="text-center py-8 space-y-4">
                                                <p className="text-sm text-muted-foreground px-4">Our AI has found {result.hidden_gems.length} authentic local secrets near your route that are not in normal guidebooks.</p>
                                                <button
                                                    onClick={() => setGemsUnlocked(true)}
                                                    className="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 group/btn relative overflow-hidden"
                                                >
                                                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-white/20 to-emerald-600 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
                                                    <Sparkles className="w-5 h-5 pulse" />
                                                    Unlock {result.hidden_gems.length} Local Secrets
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {result.hidden_gems.map((gem, idx) => (
                                                    <motion.div
                                                        key={gem.id || idx}
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: idx * 0.1 }}
                                                        className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-emerald-500/30 transition-all group/gem"
                                                    >
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase tracking-tighter">
                                                                    {gem.type}
                                                                </span>
                                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase tracking-tighter flex items-center gap-1">
                                                                    <Heart className="w-2 h-2" /> Hidden Gem
                                                                </span>
                                                            </div>
                                                            <div className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                                                                <Users className="w-3 h-3" /> {gem.crowd_level} crowds
                                                            </div>
                                                        </div>
                                                        <h4 className="font-bold text-foreground mb-1 group-hover/gem:text-emerald-500 transition-colors uppercase tracking-tight">{gem.title}</h4>
                                                        <p className="text-xs text-muted-foreground leading-relaxed mb-3">{gem.description}</p>
                                                        <div className="flex flex-wrap gap-2 items-center text-[10px] font-bold text-muted-foreground uppercase">
                                                            <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg">
                                                                <Clock className="w-3 h-3 text-emerald-500" /> {gem.best_time}
                                                            </div>
                                                            <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg">
                                                                <MapPin className="w-3 h-3 text-emerald-500" /> {gem.map_hint}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                                <p className="text-[9px] text-center text-muted-foreground italic mt-4 opacity-60">These spots are verified favorites of the local community.</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                    <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
                                        <Map className="text-primary focus:outline-none" /> Interactive Travel Route
                                    </h3>

                                    <div id="itinerary-map" className="mb-8">
                                        <GoogleMapView
                                            days={result.itinerary}
                                            center={result.map_sync.center}
                                            focusedLocation={focusedLocation}
                                        />
                                    </div>

                                    <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
                                        <Sun className="text-primary focus:outline-none" /> Live Destination Insights
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4">
                                        {result.meta.destination_insights ? (
                                            <>
                                                {/* Weather Widget (Real Data) */}
                                                <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 shadow-lg relative overflow-hidden group">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Current Weather</p>
                                                            <h4 className="text-3xl font-bold text-foreground">{result.meta.destination_insights.current_weather.temp}</h4>
                                                            <p className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
                                                                <Cloud className="w-4 h-4" /> {result.meta.destination_insights.current_weather.condition}
                                                            </p>
                                                        </div>
                                                        <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                                                            <Sun className="w-6 h-6 text-blue-400 animate-spin-slow" />
                                                        </div>
                                                    </div>
                                                    <div className="mt-4 pt-4 border-t border-blue-500/10 grid grid-cols-3 text-center">
                                                        <div>
                                                            <p className="text-[10px] text-muted-foreground uppercase">Humidity</p>
                                                            <p className="font-bold">{result.meta.destination_insights.current_weather.humidity}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-muted-foreground uppercase">Wind</p>
                                                            <p className="font-bold">{result.meta.destination_insights.current_weather.wind}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-muted-foreground uppercase">UV Index</p>
                                                            <p className="font-bold">Moderate</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Currency Widget (Real Data) */}
                                                <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 shadow-lg">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                                                <Wallet className="w-5 h-5 text-emerald-400" />
                                                            </div>
                                                            <div>
                                                                <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Currency</p>
                                                                <h4 className="font-bold text-foreground">
                                                                    1 {result.meta.destination_insights.currency_conversion.source} ≈ {result.meta.destination_insights.currency_conversion.rate}
                                                                </h4>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                                        Live market rates. ATM withdrawals recommended for best value.
                                                    </p>
                                                </div>

                                                {/* Local Phrase Widget (Real Data) */}
                                                <div className="p-6 rounded-2xl bg-card/50 border border-white/10 shadow-lg">
                                                    <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                                                        <HeartHandshake className="w-4 h-4 text-primary" /> Phrase of the Day
                                                    </h4>
                                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                                        <p className="text-2xl font-serif italic text-primary mb-1">
                                                            "{result.meta.destination_insights.local_phrase.phrase}"
                                                        </p>
                                                        <p className="text-xs text-muted-foreground uppercase tracking-widest">
                                                            {result.meta.destination_insights.local_phrase.meaning}
                                                        </p>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="p-6 text-center text-muted-foreground text-sm border border-white/5 rounded-2xl bg-white/5">
                                                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary/50" />
                                                Loading live destination insights...
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 p-4 rounded-xl bg-card/50 border text-[11px] text-muted-foreground leading-relaxed">
                                        <p>Real-time insights powered by Gemini. <span className="opacity-50">Maps rendered via Google Cloud.</span></p>
                                    </div>

                                {/* Smart Navigation Section - NEW Suggestions UI */}
                                {result.meta.transit_suggestions && result.meta.transit_suggestions.length > 0 && (
                                    <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/10 via-primary/5 to-transparent border border-primary/20 shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                                            <Compass className="w-32 h-32" />
                                        </div>
                                        
                                        <div className="flex items-center gap-3 mb-6 relative z-10">
                                            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                                                <Zap className="w-6 h-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-display font-bold text-foreground">Smart Navigation</h3>
                                                <p className="text-[10px] text-primary/70 uppercase tracking-widest font-bold">WandrAI Arrival Intelligence</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4 relative z-10">
                                            {result.meta.transit_suggestions.map((sug, i) => (
                                                <motion.div 
                                                    key={i} 
                                                    whileHover={{ y: -4, scale: 1.02 }}
                                                    className="p-5 rounded-[2rem] bg-white/[0.04] backdrop-blur-md border border-white/10 hover:border-primary/40 hover:bg-white/[0.06] transition-all group/sug shadow-lg hover:shadow-primary/10"
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 mt-0.5 group-hover/sug:rotate-12 transition-transform">
                                                            {sug.icon_type === "train" && <Train className="w-5 h-5 text-primary" />}
                                                            {sug.icon_type === "card" && <CreditCard className="w-5 h-5 text-primary" />}
                                                            {sug.icon_type === "plane" && <Plane className="w-5 h-5 text-primary" />}
                                                            {sug.icon_type === "app" && <Smartphone className="w-5 h-5 text-primary" />}
                                                            {sug.icon_type === "hack" && <Sparkles className="w-5 h-5 text-primary" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <h4 className="text-sm font-bold text-foreground mb-1 group-hover/sug:text-primary transition-colors tracking-tight">{sug.title}</h4>
                                                            <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">{sug.description}</p>
                                                            {sug.action_url && (
                                                                <button 
                                                                    onClick={() => window.open(sug.action_url, '_blank')}
                                                                    className="mt-3 text-[10px] font-bold text-primary flex items-center gap-1.5 hover:gap-2 transition-all group-hover/btn:translate-x-1"
                                                                >
                                                                    Get Started <ArrowRight className="w-3 h-3" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}
                                            
                                            <Button
                                                variant="ghost" 
                                                onClick={() => navigate("/transit-hub", { state: { city: result.meta.destination_cities[0] } })}
                                                className="w-full mt-2 text-xs text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all rounded-2xl py-7 border border-dashed border-white/10 hover:border-primary/30"
                                            >
                                                Deep Dive into Transit Intelligence <ArrowRight className="ml-2 w-3 h-3" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            <Navigation />

            {/* Background Decorations */}
            <div className="fixed inset-0 -z-10 pointer-events-none">
                <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl opacity-50" />
                <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl opacity-50" />
            </div>

            <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center min-h-[85vh]">
                <AnimatePresence mode="wait">
                    {isLoading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="text-center"
                        >
                            <div className="relative w-24 h-24 mx-auto mb-8">
                                <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
                                <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin" />
                                <Sparkles className="absolute inset-0 m-auto text-primary w-8 h-8 animate-pulse" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2">Crafting Your Itinerary</h2>
                            <p className="text-muted-foreground">Our AI engine is optimizing routes, selecting the best spots,<br />and ensuring a perfect pace...</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="wizard"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="w-full max-w-2xl bg-card/30 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl"
                        >
                            {error && (
                                <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                                    {error}
                                </div>
                            )}
                            <div className="mb-8">
                                <div className="flex justify-between items-center mb-6">
                                    <h1 className="text-3xl font-display font-bold">Plan Your Trip</h1>
                                    <div className="text-sm text-muted-foreground">Step {step} of 3</div>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-primary"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(step / 3) * 100}%` }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </div>
                            </div>

                            <div className="min-h-[300px]">
                                {step === 1 && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                        <div className="space-y-2">
                                            <Label>Destination City</Label>
                                            <Input
                                                placeholder="e.g. Paris, Tokyo, New York"
                                                value={tripContext.cities[0]}
                                                onChange={(e) => setTripContext({ ...tripContext, cities: [e.target.value] })}
                                                className="bg-white/5 border-white/10 text-lg py-6"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Start Date</Label>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <Button variant={"outline"} className="w-full justify-start text-left font-normal bg-white/5 border-white/10 h-12">
                                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                                            {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                            <div className="space-y-2">
                                                <Label>End Date</Label>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <Button variant={"outline"} className="w-full justify-start text-left font-normal bg-white/5 border-white/10 h-12">
                                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                                            {endDate ? format(endDate, "PP") : <span>Pick a date</span>}
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {step === 2 && (
                                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 py-2">
                                        <div className="space-y-4">
                                            <Label className="text-base">Travel Pace</Label>
                                            <RadioGroup
                                                value={tripContext.pace}
                                                onValueChange={(v: any) => setTripContext({ ...tripContext, pace: v })}
                                                className="grid grid-cols-3 gap-4"
                                            >
                                                {["slow", "balanced", "fast"].map((pace) => (
                                                    <div key={pace}>
                                                        <RadioGroupItem value={pace} id={pace} className="peer sr-only" />
                                                        <Label
                                                            htmlFor={pace}
                                                            className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer h-full"
                                                        >
                                                            <Activity className="mb-2 h-6 w-6" />
                                                            <span className="capitalize font-medium">{pace}</span>
                                                        </Label>
                                                    </div>
                                                ))}
                                            </RadioGroup>
                                        </div>

                                        <div className="space-y-4">
                                            <Label className="text-base">Budget Level</Label>
                                            <RadioGroup
                                                value={tripContext.budget}
                                                onValueChange={(v: any) => setTripContext({ ...tripContext, budget: v })}
                                                className="grid grid-cols-3 gap-4"
                                            >
                                                {["low", "medium", "luxury"].map((budget) => (
                                                    <div key={budget}>
                                                        <RadioGroupItem value={budget} id={budget} className="peer sr-only" />
                                                        <Label
                                                            htmlFor={budget}
                                                            className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer h-full"
                                                        >
                                                            <Wallet className="mb-2 h-6 w-6" />
                                                            <span className="capitalize font-medium">{budget}</span>
                                                        </Label>
                                                    </div>
                                                ))}
                                            </RadioGroup>
                                        </div>
                                    </div>
                                )}

                                {step === 3 && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                        <Label className="text-base mb-4 block">What kind of experiences do you want?</Label>
                                        <div className="grid grid-cols-2 gap-4">
                                            {interests.map((interest) => (
                                                <div
                                                    key={interest.id}
                                                    onClick={() => {
                                                        if (selectedInterests.includes(interest.id)) {
                                                            setSelectedInterests(selectedInterests.filter(i => i !== interest.id));
                                                        } else {
                                                            setSelectedInterests([...selectedInterests, interest.id]);
                                                        }
                                                    }}
                                                    className={cn(
                                                        "cursor-pointer p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3",
                                                        selectedInterests.includes(interest.id)
                                                            ? "border-primary bg-primary/10"
                                                            : "border-muted hover:border-primary/50"
                                                    )}
                                                >
                                                    <div className={cn(
                                                        "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                                                        selectedInterests.includes(interest.id) ? "bg-primary text-primary-foreground" : "bg-muted"
                                                    )}>
                                                        <interest.icon className="w-5 h-5" />
                                                    </div>
                                                    <span className="font-medium">{interest.label}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between pt-6 border-t border-white/10 mt-6">
                                <Button
                                    variant="ghost"
                                    onClick={prevStep}
                                    className="hover:bg-white/5"
                                >
                                    Back
                                </Button>
                                {step < 3 ? (
                                    <Button onClick={nextStep} className="bg-primary hover:bg-primary/90">
                                        Next Step <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                ) : (
                                    <Button onClick={handleGenerate} className="bg-primary hover:bg-primary/90 px-8">
                                        <Sparkles className="mr-2 w-4 h-4" /> Generate Itinerary
                                    </Button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Itineraries;
