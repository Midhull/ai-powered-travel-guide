import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { MapPin, Calendar, Users, Wallet, Sparkles } from "lucide-react";
import { Button } from "./ui/button";

const travelStyles = [
  { id: "adventure", label: "Adventure", emoji: "🏔️" },
  { id: "relaxation", label: "Relaxation", emoji: "🏖️" },
  { id: "culture", label: "Culture", emoji: "🏛️" },
  { id: "food", label: "Food & Wine", emoji: "🍷" },
  { id: "romance", label: "Romance", emoji: "💕" },
  { id: "family", label: "Family", emoji: "👨‍👩‍👧‍👦" },
];

export default function TripPlannerSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);

  const toggleStyle = (id: string) => {
    setSelectedStyles((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <section id="planner" className="py-24 md:py-32 bg-muted/30 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 opacity-30">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      </div>

      <div className="container mx-auto px-4" ref={ref}>
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="inline-block text-primary text-sm font-medium uppercase tracking-wider mb-4">
              Start Planning
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
              Let's Create Your Dream Trip
            </h2>
            <p className="text-lg text-muted-foreground">
              Tell us about your ideal adventure and watch the magic unfold.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-panel-strong rounded-3xl p-6 md:p-10"
          >
            <div className="space-y-8">
              {/* Destination */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Where would you like to go?
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Enter destination, region, or 'surprise me!'"
                    className="w-full pl-12 pr-4 py-4 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {/* Dates & Travelers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    When are you traveling?
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Select dates"
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    How many travelers?
                  </label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <select className="w-full pl-12 pr-4 py-4 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground appearance-none cursor-pointer">
                      <option value="1">1 Traveler</option>
                      <option value="2">2 Travelers</option>
                      <option value="3">3 Travelers</option>
                      <option value="4">4 Travelers</option>
                      <option value="5+">5+ Travelers</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  What's your budget range?
                </label>
                <div className="relative">
                  <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <select className="w-full pl-12 pr-4 py-4 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground appearance-none cursor-pointer">
                    <option value="">Select budget range</option>
                    <option value="budget">Budget-friendly ($)</option>
                    <option value="moderate">Moderate ($$)</option>
                    <option value="premium">Premium ($$$)</option>
                    <option value="luxury">Luxury ($$$$)</option>
                  </select>
                </div>
              </div>

              {/* Travel Style */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  What type of experience are you looking for?
                </label>
                <div className="flex flex-wrap gap-3">
                  {travelStyles.map((style) => (
                    <motion.button
                      key={style.id}
                      onClick={() => toggleStyle(style.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`px-4 py-3 rounded-xl border transition-all ${
                        selectedStyles.includes(style.id)
                          ? "bg-primary border-primary text-primary-foreground"
                          : "bg-background/50 border-border hover:border-primary/50 text-foreground"
                      }`}
                    >
                      <span className="mr-2">{style.emoji}</span>
                      {style.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <Button variant="hero" size="lg" className="w-full">
                <Sparkles className="w-5 h-5 mr-2" />
                Generate My Perfect Itinerary
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
