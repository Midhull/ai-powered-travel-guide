import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Train, Plane, Search, MapPin, CreditCard, Smartphone, Info, Loader2, ArrowRight, Ticket, Globe, Zap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getTransitIntelligence, getFlightIntelligence, TransitIntel, FlightIntel } from "@/services/transitService";

export default function TransitHub() {
    const location = useLocation();
    const passedState = location.state as { city?: string; destination?: string; origin?: string };
    
    const [cityQuery, setCityQuery] = useState(passedState?.city || "");
    const [transitData, setTransitData] = useState<TransitIntel | null>(null);
    const [isTransitLoading, setIsTransitLoading] = useState(false);

    const [origin, setOrigin] = useState(passedState?.origin || "");
    const [destination, setDestination] = useState(passedState?.destination || passedState?.city || "");
    const [flightData, setFlightData] = useState<FlightIntel | null>(null);
    const [isFlightLoading, setIsFlightLoading] = useState(false);

    // Auto-trigger search if data passed from Itinerary
    useEffect(() => {
        if (passedState?.city && !transitData && !isTransitLoading) {
            handleTransitSearch();
        }
        if (passedState?.origin && passedState?.destination && !flightData && !isFlightLoading) {
            handleFlightSearch();
        }
    }, [passedState]);

    const handleTransitSearch = async () => {
        if (!cityQuery) return;
        setIsTransitLoading(true);
        try {
            const data = await getTransitIntelligence(cityQuery);
            setTransitData(data);
            toast.success("Transit Intelligence Loaded!");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsTransitLoading(false);
        }
    };

    const handleFlightSearch = async () => {
        if (!origin || !destination) return;
        setIsFlightLoading(true);
        try {
            const data = await getFlightIntelligence(origin, destination);
            setFlightData(data);
            toast.success("Flight Intelligence Loaded!");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsFlightLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden text-white">
            <Navigation />

            {/* Background Decorations */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <Globe className="w-4 h-4" />
                        Global Transit & Ticketing Hub
                    </motion.div>

                    <h1 className="text-5xl md:text-6xl font-display font-bold mb-8 leading-tight">
                        Navigate the World <br />
                        <span className="text-gradient">Like a Local.</span>
                    </h1>

                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                        Real-time AI intelligence for global transit tickets, flight booking optimizations, and airport logistics.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Public Transit Section */}
                    <div className="space-y-8">
                        <div className="glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden h-full">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                                    <Train className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">Public Transit Tickets</h2>
                                    <p className="text-sm text-muted-foreground">City passes, transit cards & local apps</p>
                                </div>
                            </div>

                            <div className="flex gap-2 mb-10">
                                <Input
                                    placeholder="Enter city (e.g. London, Seoul)"
                                    value={cityQuery}
                                    onChange={(e) => setCityQuery(e.target.value)}
                                    className="bg-white/5 border-white/10 h-12 rounded-xl"
                                />
                                <Button
                                    onClick={handleTransitSearch}
                                    disabled={isTransitLoading}
                                    className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white"
                                >
                                    {isTransitLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                                </Button>
                            </div>

                            <AnimatePresence mode="wait">
                                {transitData ? (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-6"
                                    >
                                        <div className="space-y-4">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Recommended Transit Cards</h4>
                                            {transitData.transport_cards.map((card, i) => (
                                                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-all group">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h5 className="font-bold flex items-center gap-2">
                                                            <CreditCard className="w-4 h-4 text-emerald-500" />
                                                            {card.name}
                                                        </h5>
                                                        <Badge variant="outline" className="text-emerald-400 border-emerald-400/20">{card.cost}</Badge>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mb-3">Buy at: {card.where_to_buy}</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {card.benefits.map((b, idx) => (
                                                            <span key={idx} className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-medium">
                                                                {b}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-4">
                                                <h4 className="text-xs font-bold uppercase tracking-widest text-blue-400">Essential Apps</h4>
                                                {transitData.best_apps.map((app, i) => (
                                                    <div key={i} className="p-3 rounded-lg bg-white/5 text-xs">
                                                        <div className="flex items-center gap-2 font-bold mb-1">
                                                            <Smartphone className="w-3 h-3 text-blue-400" />
                                                            {app.name}
                                                        </div>
                                                        <p className="opacity-70 line-clamp-1">{app.purpose}</p>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="space-y-4">
                                                <h4 className="text-xs font-bold uppercase tracking-widest text-amber-400">Airport Transfers</h4>
                                                {transitData.airport_transfer.map((t, i) => (
                                                    <div key={i} className="p-3 rounded-lg bg-white/5 text-xs">
                                                        <div className="flex justify-between font-bold mb-1">
                                                            <span>{t.method}</span>
                                                            <span className="text-amber-400">{t.estimated_cost}</span>
                                                        </div>
                                                        <p className="opacity-70">{t.duration} min duration</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 opacity-20">
                                        <Ticket className="w-16 h-16 mb-4" />
                                        <p>Enter a city to reveal transit intelligence</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Flight Assistance Section */}
                    <div className="space-y-8">
                        <div className="glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden h-full">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                                    <Plane className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">Flight Assistant</h2>
                                    <p className="text-sm text-muted-foreground">Booking windows, price ranges & pro-tips</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 mb-10">
                                <Input
                                    placeholder="Origin"
                                    value={origin}
                                    onChange={(e) => setOrigin(e.target.value)}
                                    className="bg-white/5 border-white/10 h-12 rounded-xl"
                                />
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Destination"
                                        value={destination}
                                        onChange={(e) => setDestination(e.target.value)}
                                        className="bg-white/5 border-white/10 h-12 rounded-xl"
                                    />
                                    <Button
                                        onClick={handleFlightSearch}
                                        disabled={isFlightLoading}
                                        className="h-12 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white"
                                    >
                                        {isFlightLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                {flightData ? (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-8"
                                    >
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-6 rounded-[2rem] bg-blue-500/10 border border-blue-500/20">
                                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2">Ideal Booking Window</h4>
                                                <p className="text-xl font-bold">{flightData.best_booking_window}</p>
                                            </div>
                                            <div className="p-6 rounded-[2rem] bg-emerald-500/10 border border-emerald-500/20">
                                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2">Price Estimate</h4>
                                                <p className="text-xl font-bold">{flightData.average_price_range}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Carrier Intelligence</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {flightData.key_airlines.map((airline, i) => (
                                                    <Badge key={i} className="bg-white/5 text-white border-white/10 py-2 px-4 rounded-xl">
                                                        {airline}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                                                <Zap className="w-3 h-3" /> Representative Live Tickets
                                            </h4>
                                            <div className="space-y-3">
                                                {flightData.live_ticket_estimates.map((ticket, i) => (
                                                    <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all flex items-center justify-between group">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold">{ticket.airline}</span>
                                                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-tight">
                                                                <span>{ticket.flight_number}</span>
                                                                <span>•</span>
                                                                <span>{ticket.departure_time}</span>
                                                            </div>
                                                        </div>
                                                        <div className="text-right flex flex-col items-end gap-1">
                                                            <span className="text-sm font-bold text-emerald-400">{ticket.price_estimate}</span>
                                                            <button
                                                                onClick={() => window.open(`https://www.ixigo.com/search/result/flight/${origin}/${destination}/08012026//1/0/0/economy`, '_blank')}
                                                                className="text-[9px] font-bold uppercase bg-blue-600/20 text-blue-400 px-2 py-1 rounded hover:bg-blue-600 hover:text-white transition-all"
                                                            >
                                                                Book on Ixigo
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                                                <ShieldCheck className="w-4 h-4" /> Flight Hacker Pro-Tips
                                            </h4>
                                            <ul className="space-y-4">
                                                {flightData.pro_tips.map((tip, i) => (
                                                    <li key={i} className="flex gap-3 text-sm text-muted-foreground leading-relaxed">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
                                                        {tip}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 opacity-20">
                                        <Plane className="w-16 h-16 mb-4" />
                                        <p>Chart your route for flight intelligence</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
