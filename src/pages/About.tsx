import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Compass, Sparkles, Globe, Users, Shield, Target } from "lucide-react";

export default function About() {
    return (
        <div className="min-h-screen bg-background">
            <Navigation />

            {/* Hero Section */}
            <div className="pt-32 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 -z-10 bg-grid-white/5" />
                <div className="container mx-auto px-4 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl mx-auto space-y-6"
                    >
                        <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest border border-primary/20">
                            Our Mission
                        </span>
                        <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight">
                            Redefining the <span className="text-gradient">Art of Travel</span>
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed">
                            Horizon AI was founded with a single vision: to transform how the world explores by combining cutting-edge artificial intelligence with human curiosity.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Core Values */}
            <main className="container mx-auto px-4 py-24">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: Sparkles,
                            title: "AI Precision",
                            desc: "We use advanced large language models to curate itineraries that aren't just lists, but experiences tailored to your soul."
                        },
                        {
                            icon: Globe,
                            title: "Global Discovery",
                            desc: "Our database spans every corner of the planet, from bustling metropolises to the quietest hidden villages."
                        },
                        {
                            icon: Shield,
                            title: "Safe Journeys",
                            desc: "Travel with confidence. Our real-time safety intelligence ensures you stay informed and protected 24/7."
                        }
                    ].map((value, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="glass-panel p-10 rounded-[2.5rem] space-y-6"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                                <value.icon className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="text-2xl font-bold font-display">{value.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">{value.desc}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Team Section */}
                <section className="mt-32 space-y-16">
                    <div className="text-center space-y-4">
                        <h2 className="text-4xl font-display font-bold">The Minds Behind WandrAI</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto italic">
                            A global collective of travelers, engineers, and designers obsessed with the future of exploration.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {[
                            { name: "Midhul Binsal", role: "CEO & Founder", image: "https://image2url.com/r2/default/images/1772645440059-4dc80a07-0cdb-47c3-a70e-55c00acf4447.jpg" },
                            { name: "Raseel", role: "Head of AI", image: "https://image2url.com/r2/default/images/1772644800682-67b165d0-fb4d-4492-9953-5f5388fd9b7e.jpg" },
                            { name: "Shahim", role: "Lead Designer", image: "https://image2url.com/r2/default/images/1772645586831-0388c167-56c4-4887-a262-0fcdc78aa949.jpg" },
                            { name: "Shahid", role: "Safety Ops", image: "https://image2url.com/r2/default/images/1772645503151-a544e563-41f2-49d5-99e2-c84394cd86ff.jpg" }
                        ].map((person, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="group cursor-pointer"
                            >
                                <div className="aspect-square rounded-3xl overflow-hidden mb-6 relative">
                                    <img src={person.image} alt={person.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 scale-110 group-hover:scale-100" />
                                    <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <h4 className="text-xl font-bold font-display">{person.name}</h4>
                                <p className="text-primary text-sm font-bold uppercase tracking-widest">{person.role}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Culture Section */}
                <section className="mt-32 glass-panel-strong p-16 rounded-[3rem] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5">
                        <Target className="w-64 h-64 text-primary" />
                    </div>
                    <div className="max-w-2xl space-y-8 relative z-10">
                        <h2 className="text-4xl font-display font-bold">Join the Expedition</h2>
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            We're always looking for visionaries to help us map the future. Whether you're a developer, a writer, or a seasoned explorer, your journey starts here.
                        </p>
                        <div className="flex gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20"
                            >
                                View Careers
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold"
                            >
                                Read Our Blog
                            </motion.button>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
