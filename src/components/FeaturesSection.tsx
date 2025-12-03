import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Brain, Route, Sparkles, Shield, Clock, Heart } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Intelligence",
    description: "Our advanced AI learns your preferences and crafts personalized recommendations just for you.",
  },
  {
    icon: Route,
    title: "Smart Itineraries",
    description: "Optimized routes, timing, and activities that maximize your experience while minimizing travel fatigue.",
  },
  {
    icon: Sparkles,
    title: "Hidden Gems",
    description: "Discover off-the-beaten-path locations and local secrets that most tourists never find.",
  },
  {
    icon: Shield,
    title: "Travel Safe",
    description: "Real-time safety updates, emergency contacts, and health advisories for worry-free adventures.",
  },
  {
    icon: Clock,
    title: "24/7 AI Assistant",
    description: "Get instant answers to any travel question, any time. Your personal travel concierge never sleeps.",
  },
  {
    icon: Heart,
    title: "Curated Experiences",
    description: "From cuisine to culture, find authentic experiences that create lasting memories.",
  },
];

export default function FeaturesSection() {
  const ref = useRef(null);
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
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group glass-panel rounded-2xl p-6 md:p-8 hover:glow-primary transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
