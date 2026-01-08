import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import { Briefcase, Wind, Sun, CloudRain, Check, Plus, Trash2, Sparkles, Loader2, ArrowRight, ShieldCheck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

import { getPackingList } from "@/services/packingService";

interface PackingItem {
    id: string;
    name: string;
    category: string;
    packed: boolean;
}

export default function PackingAssistance() {
    const [destination, setDestination] = useState("");
    const [days, setDays] = useState(3);
    const [isLoading, setIsLoading] = useState(false);
    const [items, setItems] = useState<PackingItem[] | null>(null);

    const generatePackingList = async () => {
        if (!destination) {
            toast.error("Please enter a destination");
            return;
        }

        setIsLoading(true);
        try {
            const aiItems = await getPackingList(destination, days);
            setItems(aiItems);
            toast.success(`AI Packing Manifest for ${destination} generated!`);
        } catch (error: any) {
            console.error("Packing Portal Error:", error);
            toast.error("Packing Intelligence Error", {
                description: error.message || "Please check your network connection."
            });
        } finally {
            setIsLoading(false);
        }
    };

    const toggleItem = (id: string) => {
        setItems(prev => prev ? prev.map(item => item.id === id ? { ...item, packed: !item.packed } : item) : null);
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden text-foreground">
            <Navigation />

            {/* Dynamic Background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[10%] left-[10%] w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <Briefcase className="w-4 h-4" />
                        AI Smart Packing Assistant
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-6xl font-display font-bold mb-8 leading-tight"
                    >
                        Pack Perfect, <br />
                        <span className="text-gradient">Every Single Time.</span>
                    </motion.h1>

                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                        Our AI analyzes weather patterns, activity types, and local customs to build your ultimate, stress-free packing manifest.
                    </p>
                </div>

                {/* Input Interface */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="max-w-2xl mx-auto mb-20"
                >
                    <div className="glass-panel-strong p-6 rounded-[2.5rem] border border-white/10 shadow-2xl space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Destination</label>
                                <div className="flex items-center gap-4 px-6 h-14 bg-white/5 rounded-2xl border border-white/5 focus-within:border-primary/50 transition-all">
                                    <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                                    <input
                                        type="text"
                                        value={destination}
                                        onChange={(e) => setDestination(e.target.value)}
                                        placeholder="e.g. Kyoto, Japan"
                                        className="w-full bg-transparent border-none outline-none text-foreground font-medium placeholder:text-muted-foreground/30"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Days</label>
                                <div className="flex items-center gap-4 px-6 h-14 bg-white/5 rounded-2xl border border-white/5 focus-within:border-primary/50 transition-all">
                                    <div className="flex-1 flex items-center justify-between">
                                        <button onClick={() => setDays(Math.max(1, days - 1))} className="p-1 hover:text-primary transition-colors text-xl font-bold">-</button>
                                        <span className="font-bold text-lg">{days} Days</span>
                                        <button onClick={() => setDays(days + 1)} className="p-1 hover:text-primary transition-colors text-xl font-bold">+</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            onClick={generatePackingList}
                            disabled={isLoading}
                            className="w-full h-16 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-3 transition-all"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Optimizing Logic...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" />
                                    Generate Smart List
                                </>
                            )}
                        </Button>
                    </div>
                </motion.div>

                {/* Results Section */}
                <AnimatePresence>
                    {items && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="max-w-4xl mx-auto"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-bold flex items-center gap-3">
                                    <ShieldCheck className="text-emerald-500 w-6 h-6" />
                                    Packing Manifest for {destination}
                                </h3>
                                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                                    {items.filter(i => i.packed).length} / {items.length} Packed
                                </Badge>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {/* Categories */}
                                {["Clothing", "Electronics", "Essentials", "Toiletries", "Documents"].map(cat => (
                                    <div key={cat} className="space-y-4">
                                        <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">
                                            <ShoppingBag className="w-3 h-3" /> {cat}
                                        </h4>
                                        <div className="space-y-3">
                                            {items.filter(i => i.category === cat || (cat === "Essentials" && !["Clothing", "Electronics", "Toiletries", "Documents"].includes(i.category))).map(item => (
                                                <motion.div
                                                    key={item.id}
                                                    whileHover={{ x: 5 }}
                                                    onClick={() => toggleItem(item.id)}
                                                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${item.packed
                                                        ? "bg-emerald-500/10 border-emerald-500/30 opacity-60"
                                                        : "bg-white/5 border-white/10 hover:border-primary/30"
                                                        }`}
                                                >
                                                    <span className={`text-sm font-medium ${item.packed ? "line-through" : ""}`}>{item.name}</span>
                                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${item.packed ? "bg-emerald-500 border-emerald-500" : "border-white/20"
                                                        }`}>
                                                        {item.packed && <Check className="w-3 h-3 text-white" />}
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Bottom CTA */}
                <div className="mt-24 text-center">
                    <p className="text-muted-foreground text-sm flex items-center justify-center gap-2 mb-4">
                        <CloudRain className="w-4 h-4" /> Destination weather for {days} days: Partially Cloudy, 18°C
                    </p>
                </div>
            </main>
        </div>
    );
}
