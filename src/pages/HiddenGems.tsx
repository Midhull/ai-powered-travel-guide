import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Compass, Sparkles, MapPin, Heart, Clock, Users, ArrowRight, Search, Camera, Ghost, Send, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

const INITIAL_GEMS = [
    {
        id: "1",
        title: "The Whispering Alley",
        city: "Kyoto, Japan",
        type: "history",
        description: "A narrow stone-paved path hidden behind a major temple where geishas used to walk in secret. Best at blue hour.",
        best_time: "5:00 PM - 6:30 PM",
        crowd_level: "Zero",
        image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800&auto=format&fit=crop",
        tags: ["Silent", "Historic", "Photo-spot"]
    },
    {
        id: "2",
        title: "Sunrise Cove (No Name)",
        city: "Bali, Indonesia",
        type: "nature",
        description: "A small rocky inlet accessible only during low tide. Locals come here to watch the sun rise over the volcanic peaks.",
        best_time: "5:30 AM",
        crowd_level: "Very Low",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=800&auto=format&fit=crop",
        tags: ["Beach", "Sunrise", "Solo"]
    },
    {
        id: "3",
        title: "Mama's Secret Kitchen",
        city: "Lisbon, Portugal",
        type: "food",
        description: "No sign outside, just a green door. Serves the best Salted Cod in the city with recipes passed down for 4 generations.",
        best_time: "1:00 PM (Lunch)",
        crowd_level: "Locals Only",
        image: "https://images.unsplash.com/photo-1555392858-45cbb516386a?q=80&w=800&auto=format&fit=crop",
        tags: ["Authentic", "Cash Only", "Foodie"]
    },
    {
        id: "4",
        title: "The Neon Library",
        city: "Tokyo, Japan",
        type: "nightlife",
        description: "An underground speakeasy styled as a 1950s library. You have to pull the correct book on the shelf to enter.",
        best_time: "11:00 PM",
        crowd_level: "Limited",
        image: "https://images.unsplash.com/photo-1514525253344-f814d8745b55?q=80&w=800&auto=format&fit=crop",
        tags: ["Speakeasy", "Jazz", "Members Only"]
    }
];

const CATEGORIES = [
    { label: 'All Secrets', value: 'all' },
    { label: 'Nature', value: 'nature' },
    { label: 'Local Food', value: 'food' },
    { label: 'After Dark', value: 'nightlife' },
    { label: 'Lost History', value: 'history' }
];

export default function HiddenGems() {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [gems, setGems] = useState(INITIAL_GEMS);
    const [dialogOpen, setDialogOpen] = useState(false);

    const filteredGems = gems.filter(gem => {
        const matchesSearch = gem.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
            gem.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === "all" || gem.type === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData(e.currentTarget);
        const title = formData.get("title") as string;
        const city = formData.get("city") as string;
        const type = formData.get("type") as string;
        const description = formData.get("description") as string;
        const best_time = formData.get("best_time") as string;

        // Simulating API call
        setTimeout(() => {
            const newGem = {
                id: Math.random().toString(36).substr(2, 9),
                title,
                city,
                type: type || "secret",
                description,
                best_time: best_time || "Anytime",
                crowd_level: "Very Low",
                image: `https://loremflickr.com/800/600/travel,${city.split(',')[0].trim()}`,
                tags: ["New discovery", "Session Local"]
            };

            setGems(prev => [newGem, ...prev]);
            setIsSubmitting(false);
            setIsSubmitted(true);

            // Log the contribution to Supabase
            if (user) {
                supabase.from('user_logs').insert({
                    user_id: user.id,
                    event_type: 'contribute_gem',
                    content: `User submitted gem: ${title} in ${city}`,
                    metadata: { title, city, type }
                }).then();
            }

            toast.success("Hidden Gem discovered!", {
                description: `${title} has been added to the vault for this session.`,
                icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            });
            setTimeout(() => {
                setIsSubmitted(false);
                setDialogOpen(false);
            }, 1000);
        }, 1500);
    };

    const handleSearch = () => {
        if (user && searchQuery) {
            supabase.from('user_logs').insert({
                user_id: user.id,
                event_type: 'search_gems',
                content: `User searched for: ${searchQuery}`,
                metadata: { query: searchQuery }
            }).then();
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            <Navigation />

            {/* Background Ambient Glows */}
            <div className="fixed inset-0 -z-10 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-[150px] opacity-30" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[120px] opacity-20" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24">
                {/* Hero Section */}
                <section className="text-center mb-24 max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold uppercase tracking-[0.2em] mb-8">
                            <Sparkles className="w-4 h-4 pulse" />
                            The Vault of Secrets
                        </div>
                        <h1 className="text-5xl md:text-7xl font-display font-bold mb-8 leading-tight">
                            Where Tourists Don't <br />
                            <span className="text-gradient-emerald">Take Photos.</span>
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed mb-12 max-w-2xl mx-auto">
                            Welcome to the WandrAI Vault. Every location here has been verified by our local agents for authenticity and exclusivity.
                        </p>

                        <div className="relative max-w-2xl mx-auto group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/50 to-amber-500/50 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-500"></div>
                            <div className="relative flex items-center bg-card border border-white/10 rounded-2xl p-2 shadow-2xl">
                                <div className="flex-1 flex items-center px-4 gap-3">
                                    <Search className="w-5 h-5 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Enter a city to reveal its secrets..."
                                        className="bg-transparent border-none outline-none w-full text-lg py-3 text-foreground"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button 
                                    onClick={handleSearch}
                                    className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20"
                                >
                                    Reveal
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </section>

                <section className="mb-16 flex flex-wrap justify-center gap-4">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.value}
                            onClick={() => setSelectedCategory(cat.value)}
                            className={`px-6 py-3 rounded-full text-sm font-bold border transition-all ${selectedCategory === cat.value
                                ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                : "bg-white/5 border-white/10 hover:border-emerald-500/30 text-muted-foreground"
                                }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </section>

                {/* Gems Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    <AnimatePresence mode="popLayout">
                        {filteredGems.map((gem, idx) => (
                            <motion.div
                                key={gem.id}
                                layout
                                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.5, delay: idx < 3 ? idx * 0.1 : 0 }}
                                className="group relative"
                            >
                                <div className="absolute -inset-2 bg-gradient-to-b from-emerald-500/20 to-transparent rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                <div className="relative bg-card border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl transition-transform duration-500 group-hover:-translate-y-2 h-full flex flex-col">
                                    <div className="h-64 relative overflow-hidden shrink-0">
                                        <img
                                            src={gem.image}
                                            alt={gem.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                                        <div className="absolute top-4 left-4 flex gap-2">
                                            <div className="px-3 py-1 rounded-full bg-emerald-500 text-[10px] font-bold uppercase tracking-widest text-white ring-4 ring-black/20">
                                                {gem.type}
                                            </div>
                                            <div className="px-3 py-1 rounded-full bg-amber-500 text-[10px] font-bold uppercase tracking-widest text-white ring-4 ring-black/20 flex items-center gap-1">
                                                <Heart className="w-2 h-2" /> Hidden
                                            </div>
                                        </div>

                                        <div className="absolute bottom-4 left-4 right-4 text-white">
                                            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-widest opacity-80 mb-1">
                                                <MapPin className="w-3 h-3 text-emerald-400 font-bold focus:outline-none" />
                                                {gem.city}
                                            </div>
                                            <h3 className="text-xl font-bold font-display">{gem.title}</h3>
                                        </div>
                                    </div>

                                    <div className="p-6 space-y-4 flex-1 flex flex-col">
                                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                                            {gem.description}
                                        </p>

                                        <div className="grid grid-cols-2 gap-4 mt-auto">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest">Best Time</span>
                                                <div className="flex items-center gap-2 text-xs font-bold">
                                                    <Clock className="w-3 h-3 text-emerald-500" />
                                                    {gem.best_time}
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest">Crowds</span>
                                                <div className="flex items-center gap-2 text-xs font-bold">
                                                    <Users className="w-3 h-3 text-emerald-500" />
                                                    {gem.crowd_level}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                            <div className="flex gap-2">
                                                {gem.tags.map(tag => (
                                                    <span key={tag} className="text-[9px] font-bold text-muted-foreground bg-white/5 px-2 py-1 rounded-md uppercase">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                            <button className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-colors">
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Call to Action */}
                <section className="mt-40 text-center relative">
                    <div className="absolute inset-0 bg-emerald-500/10 blur-[100px] -z-10" />
                    <div className="glass-panel-strong rounded-[3rem] p-12 md:p-20 border border-emerald-500/30">
                        <Ghost className="w-16 h-16 text-emerald-500/50 mx-auto mb-8 animate-bounce" />
                        <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Know of a secret spot?</h2>
                        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
                            WandrAI is a community of explorers. Share your hidden findings with the vault and help others discover the real world.
                        </p>

                        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                            <DialogTrigger asChild>
                                <button className="px-12 py-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl hover:scale-105 transition-all shadow-2xl shadow-emerald-500/20 active:scale-95">
                                    Submit a Hidden Gem
                                </button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[500px] glass-panel-strong border-emerald-500/20 p-0 overflow-hidden">
                                <form onSubmit={handleFormSubmit}>
                                    <div className="p-8 space-y-6">
                                        <DialogHeader>
                                            <DialogTitle className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                    <Compass className="w-6 h-6 text-emerald-500" />
                                                </div>
                                                Contribute to the Vault
                                            </DialogTitle>
                                            <DialogDescription className="text-muted-foreground text-left text-base pt-2">
                                                Share your secret discoveries. Our agents will verify and add them to the global map.
                                            </DialogDescription>
                                        </DialogHeader>

                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="title" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Gem Name</Label>
                                                    <Input name="title" id="title" placeholder="e.g. Whispering Alley" className="bg-white/5 border-white/10 focus:border-emerald-500/50 rounded-xl h-12" required />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="city" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Location / City</Label>
                                                    <Input name="city" id="city" placeholder="e.g. Kyoto, Japan" className="bg-white/5 border-white/10 focus:border-emerald-500/50 rounded-xl h-12" required />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="type" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Gem Category</Label>
                                                <Select name="type" required>
                                                    <SelectTrigger className="bg-white/5 border-white/10 focus:border-emerald-500/50 rounded-xl h-12 outline-none">
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-[#0A0A0A] border-emerald-500/20 text-foreground">
                                                        <SelectItem value="nature" className="focus:bg-emerald-500/20 focus:text-emerald-500">Nature & Wild</SelectItem>
                                                        <SelectItem value="food" className="focus:bg-emerald-500/20 focus:text-emerald-500">Secret Food Spot</SelectItem>
                                                        <SelectItem value="culture" className="focus:bg-emerald-500/20 focus:text-emerald-500">Cultural Ritual</SelectItem>
                                                        <SelectItem value="viewpoint" className="focus:bg-emerald-500/20 focus:text-emerald-500">Hidden Viewpoint</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="description" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">The Secret (What makes it special?)</Label>
                                                <Textarea name="description" id="description" placeholder="Describe the vibe, how to find it, or any local tips..." className="bg-white/5 border-white/10 focus:border-emerald-500/50 rounded-xl min-h-[100px] resize-none" required />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="best_time" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Best Time to Visit</Label>
                                                <Input name="best_time" id="best_time" placeholder="e.g. Blue hour or Early Mornings" className="bg-white/5 border-white/10 focus:border-emerald-500/50 rounded-xl h-12" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-8 pt-0 flex gap-4">
                                        <DialogClose asChild>
                                            <button type="button" className="flex-1 h-14 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold transition-all">
                                                Cancel
                                            </button>
                                        </DialogClose>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="flex-[2] h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 relative overflow-hidden"
                                        >
                                            {isSubmitting ? (
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                                >
                                                    <Sparkles className="w-5 h-5" />
                                                </motion.div>
                                            ) : isSubmitted ? (
                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                                                    <CheckCircle2 className="w-5 h-5" /> Sent!
                                                </motion.div>
                                            ) : (
                                                <>
                                                    <Send className="w-5 h-5" />
                                                    Submit to Vault
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
