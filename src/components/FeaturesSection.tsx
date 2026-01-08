import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Route, Sparkles, Shield, Clock, Camera, Ticket, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Briefcase,
    title: "Packing Assistance",
    description: "Receive AI-generated packing lists tailored to your destination's weather, activities, and trip duration.",
    path: "/packing-assistance",
  },
  {
    icon: Route,
    title: "Smart Itineraries",
    description: "Optimized routes, timing, and activities that maximize your experience while minimizing travel fatigue.",
    path: "/itineraries",
  },
  {
    icon: Sparkles,
    title: "Hidden Gems",
    description: "Discover off-the-beaten-path locations and local secrets that most tourists never find.",
    path: "/hidden-gems",
  },
  {
    icon: Shield,
    title: "Travel Safe",
    description: "Real-time safety updates, emergency contacts, and health advisories for worry-free adventures.",
    path: "/travel-safe",
  },
  {
    icon: Clock,
    title: "24/7 AI Assistant",
    description: "Get instant answers to any travel question, any time. Your personal travel concierge never sleeps.",
    id: "assistant",
    isLive: true,
  },
  {
    icon: Camera,
    title: "Landmark Recognition",
    description: "Identify any monument instantly with AI vision to unlock historical secrets and architectural stories.",
    path: "/landmark-recognition",
  },
  {
    icon: Ticket,
    title: "Transit & Ticketing",
    description: "Get real-time advice on public transport passes, local transit apps, and flight booking hacks.",
    path: "/transit-hub",
  },
];

export default function FeaturesSection() {
  const ref = useRef(null);
  const navigate = useNavigate();
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="py-24 md:py-32 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 -left-32 w-64 h-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="container mx-auto px-4" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="inline-block text-primary text-sm font-medium uppercase tracking-wider mb-4">
            Why Choose WandrAI
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
            Travel Smarter, Not Harder
          </h2>
          <p className="text-lg text-muted-foreground">
            Our AI doesn't just plan trips — it understands the art of travel.
            Every recommendation is tailored to create your perfect adventure.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className={`group glass-panel rounded-[2rem] p-8 md:p-10 hover:glow-primary transition-all duration-500 cursor-pointer relative overflow-hidden`}
              onClick={() => {
                if (feature.path) navigate(feature.path);
                else if (feature.id) document.getElementById(feature.id)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                {feature.isLive && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Live Now</span>
                  </div>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold text-foreground mb-4">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed text-base mb-8">
                {feature.description}
              </p>

              <div className="flex items-center gap-2 text-primary font-bold text-sm group-hover:gap-3 transition-all duration-300">
                <span>Explore Feature</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>

              {/* Decorative Corner Shine */}
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
