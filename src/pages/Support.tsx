import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Search, BookOpen, MessageCircle, ShieldCheck, Scale, FileText, ChevronRight, HelpCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "react-router-dom";

export default function Support() {
    const location = useLocation();
    const getDefaultTab = () => {
        if (location.pathname.includes('privacy')) return 'privacy';
        if (location.pathname.includes('terms')) return 'terms';
        return 'help';
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navigation />

            <div className="pt-32 pb-20 bg-muted/30 border-b border-border/50">
                <div className="container mx-auto px-4 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-2xl mx-auto space-y-8"
                    >
                        <h1 className="text-5xl font-display font-bold">How can we <span className="text-gradient">help you?</span></h1>
                        <div className="relative group">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <input
                                placeholder="Search help articles, legal documents, or safety guides..."
                                className="w-full h-16 pl-16 pr-8 rounded-[2rem] bg-background border border-border/50 shadow-2xl outline-none focus:ring-2 ring-primary/20 text-lg transition-all"
                            />
                        </div>
                    </motion.div>
                </div>
            </div>

            <main className="container mx-auto px-4 py-20">
                <Tabs defaultValue={getDefaultTab()} className="space-y-16">
                    <div className="flex justify-center">
                        <TabsList className="bg-muted/50 p-1 border border-border/50 rounded-2xl h-14">
                            <TabsTrigger value="help" className="rounded-xl px-8 h-full gap-2">
                                <HelpCircle className="w-4 h-4" /> Help Center
                            </TabsTrigger>
                            <TabsTrigger value="privacy" className="rounded-xl px-8 h-full gap-2">
                                <ShieldCheck className="w-4 h-4" /> Privacy Policy
                            </TabsTrigger>
                            <TabsTrigger value="terms" className="rounded-xl px-8 h-full gap-2">
                                <Scale className="w-4 h-4" /> Terms of Service
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="help" className="space-y-16 outline-none">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { icon: BookOpen, title: "Getting Started", count: "12 articles" },
                                { icon: MessageCircle, title: "Account & Billing", count: "8 articles" },
                                { icon: ShieldCheck, title: "Safety & Security", count: "15 articles" }
                            ].map((cat, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ y: -5 }}
                                    className="glass-panel p-8 rounded-[2.5rem] cursor-pointer group"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                                            <cat.icon className="w-7 h-7 text-primary" />
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                    <h3 className="text-xl font-bold font-display mb-1">{cat.title}</h3>
                                    <p className="text-sm text-muted-foreground uppercase font-bold tracking-widest">{cat.count}</p>
                                </motion.div>
                            ))}
                        </div>

                        <section className="space-y-8">
                            <h2 className="text-3xl font-display font-bold">Frequently Asked Questions</h2>
                            <div className="space-y-4">
                                {[
                                    { q: "How accurate is the AI itinerary generation?", a: "Our models utilize real-time data grounding and human-curated destination databases to provide 95%+ accuracy in POI availability and pacing." },
                                    { q: "Can I use WandrAI offline during my trip?", a: "Yes, you can export your itineraries as PDF or sync them to our mobile app for offline access to maps and contact details." },
                                    { q: "What happens if a safety alert is issued for my location?", a: "WandrAI will send instant push notifications via the app and SMS with clear instructions on local emergency contacts and safe zones." }
                                ].map((faq, i) => (
                                    <div key={i} className="p-8 rounded-[2rem] bg-card border border-border/50 space-y-2">
                                        <p className="font-bold text-lg">{faq.q}</p>
                                        <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </TabsContent>

                    <TabsContent value="privacy" className="outline-none">
                        <div className="max-w-4xl mx-auto glass-panel-strong p-16 rounded-[3rem] space-y-12 shadow-2xl text-foreground font-medium">
                            <div className="space-y-4">
                                <h2 className="text-4xl font-display font-bold">Data Privacy Protocol</h2>
                                <p className="text-muted-foreground italic">Last Updated: January 10, 2026</p>
                            </div>

                            <section className="space-y-6">
                                <h3 className="text-2xl font-bold font-display">1. Information Collection</h3>
                                <p className="leading-relaxed text-muted-foreground">
                                    Horizon AI collects only the necessary data to personalize your travel experience. This includes travel preferences, destination interests, and optional location data when utilizing real-time safety tracking.
                                </p>
                            </section>

                            <section className="space-y-6">
                                <h3 className="text-2xl font-bold font-display">2. AI Processing</h3>
                                <p className="leading-relaxed text-muted-foreground">
                                    Your personal data is anonymized before being processed by our AI engines. We do not sell your travel patterns to third-party advertisers. Your journey is yours alone.
                                </p>
                            </section>

                            <div className="p-8 rounded-3xl bg-primary/5 border border-primary/20">
                                <p className="text-sm font-bold uppercase tracking-widest text-primary mb-2">Security Assurance</p>
                                <p className="text-muted-foreground leading-relaxed">
                                    All communications between your device and our planning cores are protected with 256-bit military-grade encryption.
                                </p>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="terms" className="outline-none">
                        <div className="max-w-4xl mx-auto glass-panel-strong p-16 rounded-[3rem] space-y-12 shadow-2xl text-foreground font-medium">
                            <div className="space-y-4">
                                <h2 className="text-4xl font-display font-bold">General Service Terms</h2>
                                <p className="text-muted-foreground italic">Last Updated: January 10, 2026</p>
                            </div>

                            <section className="space-y-6">
                                <h3 className="text-2xl font-bold font-display">1. Accepting the Agreement</h3>
                                <p className="leading-relaxed text-muted-foreground">
                                    By accessing WandrAI, you enter into a binding agreement to use our intelligence services responsibly. You acknowledge that AI-generated advice is for informational purposes and should be verified with local authorities.
                                </p>
                            </section>

                            <section className="space-y-6">
                                <h3 className="text-2xl font-bold font-display">2. User Conduct</h3>
                                <p className="leading-relaxed text-muted-foreground">
                                    Users are expected to contribute to the community in a way that respects local cultures and avoids "over-tourism" of sensitive ecological zones identified by our AI.
                                </p>
                            </section>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <Footer />
        </div>
    );
}
