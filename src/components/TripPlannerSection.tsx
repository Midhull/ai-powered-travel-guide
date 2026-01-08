import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { MapPin, Calendar, Users, Wallet, Sparkles, Navigation2, Camera, Compass, Map, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";

const vibes = [
  { id: "zen", label: "Zen & Relax", emoji: "🧘", color: "bg-emerald-500/10 text-emerald-500" },
  { id: "urban", label: "Urban Jungle", emoji: "🌆", color: "bg-blue-500/10 text-blue-500" },
  { id: "epic", label: "Epic Adventure", emoji: "🌋", color: "bg-orange-500/10 text-orange-500" },
  { id: "romantic", label: "Romantic Getaway", emoji: "🍷", color: "bg-rose-500/10 text-rose-500" },
];

export default function TripPlannerSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [destination, setDestination] = useState("");
  const [selectedVibe, setSelectedVibe] = useState("urban");
  const navigate = useNavigate();

  const handleStartPlanning = () => {
    navigate("/itineraries");
  };

  return (
    <section id="planner" className="py-24 md:py-40 relative overflow-hidden bg-background">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4" ref={ref}>
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          {/* Left Side: Text & Value Prop */}
          <div className="flex-1 space-y-8 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-6">
                <Compass className="w-3 h-3" />
                The Future of Planning
              </div>
              <h2 className="text-5xl md:text-7xl font-display font-bold leading-tight mb-6">
                Don't just travel. <br />
                <span className="text-gradient">Craft a Story.</span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-xl leading-relaxed">
                Our AI agents don't just find hotels; they discover hidden gems, optimize your route, and perfectly pace your day. Just tell us your vibe.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 gap-4 max-w-md mx-auto lg:mx-0"
            >
              <div className="p-4 rounded-2xl bg-card border border-white/5 shadow-xl">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-3">
                  <Map className="w-5 h-5 text-blue-500" />
                </div>
                <h4 className="font-bold text-sm">Smart Routes</h4>
                <p className="text-xs text-muted-foreground">Zero backtracking logic.</p>
              </div>
              <div className="p-4 rounded-2xl bg-card border border-white/5 shadow-xl">
                <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center mb-3">
                  <Camera className="w-5 h-5 text-rose-500" />
                </div>
                <h4 className="font-bold text-sm">Local Secrets</h4>
                <p className="text-xs text-muted-foreground">Verified by travel experts.</p>
              </div>
            </motion.div>
          </div>

          {/* Right Side: Immersive Input Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 w-full max-w-xl"
          >
            <div className="relative group">
              {/* Outer Glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-blue-500/50 rounded-[32px] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>

              <div className="relative glass-panel-strong rounded-[32px] p-8 md:p-12 border border-white/10 shadow-2xl overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Navigation2 className="w-24 h-24 rotate-45" />
                </div>

                <div className="relative space-y-10">
                  <div className="space-y-4">
                    <h3 className="text-2xl font-display font-bold">Where's next?</h3>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="e.g. Kyoto, Japan"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full bg-transparent border-b-2 border-white/10 focus:border-primary py-4 text-3xl font-display outline-none transition-colors placeholder:text-muted-foreground/30"
                      />
                      <MapPin className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground/50 w-6 h-6" />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Choose Your Vibe</span>
                    <div className="grid grid-cols-2 gap-4">
                      {vibes.map((vibe) => (
                        <button
                          key={vibe.id}
                          onClick={() => setSelectedVibe(vibe.id)}
                          className={`flex items-center gap-3 p-4 rounded-2xl transition-all border ${selectedVibe === vibe.id
                              ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/25 translate-y-[-2px]"
                              : "bg-white/5 border-white/5 hover:border-white/20 text-foreground"
                            }`}
                        >
                          <span className="text-xl">{vibe.emoji}</span>
                          <span className="font-medium text-sm">{vibe.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6">
                    <Button
                      onClick={handleStartPlanning}
                      className="w-full h-16 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg shadow-xl shadow-primary/20 group overflow-hidden relative"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-3">
                        <Sparkles className="w-5 h-5" />
                        Generate Experience
                      </span>
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-primary via-white/20 to-primary"
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      />
                    </Button>
                    <p className="text-center text-muted-foreground text-[10px] mt-4 uppercase tracking-[0.2em] font-bold opacity-50">
                      Powered by GPT-4o & Personalized for You
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
