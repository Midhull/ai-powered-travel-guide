import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { MessageSquare, Wand2, Map, Plane } from "lucide-react";

const steps = [
  {
    icon: MessageSquare,
    number: "01",
    title: "Tell Us Your Dreams",
    description: "Share your travel style, interests, budget, and dates. Our AI listens and understands what makes your perfect trip.",
  },
  {
    icon: Wand2,
    number: "02",
    title: "AI Creates Magic",
    description: "Watch as our AI crafts a personalized itinerary with handpicked destinations, activities, and hidden gems.",
  },
  {
    icon: Map,
    number: "03",
    title: "Customize & Perfect",
    description: "Fine-tune every detail. Swap activities, adjust timing, add experiences — make it truly yours.",
  },
  {
    icon: Plane,
    number: "04",
    title: "Embark & Explore",
    description: "Travel with confidence. Real-time updates, local tips, and 24/7 AI support throughout your journey.",
  },
];

export default function HowItWorksSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how-it-works" className="py-24 md:py-32 bg-muted/30 relative overflow-hidden">
      {/* Decorative Lines */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <svg className="absolute w-full h-full opacity-10" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,50 Q25,30 50,50 T100,50" fill="none" stroke="currentColor" strokeWidth="0.2" className="text-primary" />
        </svg>
      </div>

      <div className="container mx-auto px-4" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="inline-block text-primary text-sm font-medium uppercase tracking-wider mb-4">
            How It Works
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
            Your Journey Starts Here
          </h2>
          <p className="text-lg text-muted-foreground">
            From dream to destination in four simple steps. 
            Let our AI transform your travel vision into reality.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="relative"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
              )}
              
              <div className="glass-panel rounded-2xl p-6 md:p-8 h-full relative">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-5xl font-display font-bold text-primary/20">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
