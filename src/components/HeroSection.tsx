import { motion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowDown, Sparkles, MapPin, Calendar } from "lucide-react";
import { Button } from "./ui/button";
import heroImage from "@/assets/hero-santorini.jpg";

export default function HeroSection() {
  const { scrollY } = useScroll();
  const navigate = useNavigate();
  const y = useTransform(scrollY, [0, 500], [0, 150]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Parallax */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ y }}
      >
        <img
          src={heroImage}
          alt="Santorini at sunset"
          className="w-full h-full object-cover scale-110"
        />
        <div className="absolute inset-0 hero-overlay" />
      </motion.div>

      {/* Floating Elements */}
      <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-[10%] w-20 h-20 rounded-full bg-primary/20 blur-xl"
          animate={{ y: [0, -30, 0], x: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/3 right-[15%] w-32 h-32 rounded-full bg-primary/15 blur-2xl"
          animate={{ y: [0, 40, 0], x: [0, -30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      {/* Content */}
      <motion.div
        className="relative z-20 container mx-auto px-4 text-center"
        style={{ opacity }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 glass-panel px-4 py-2 rounded-full mb-8"
        >
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">AI-Powered Travel Planning</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 leading-tight"
        >
          Discover Your
          <br />
          <span className="text-gradient">Next Adventure</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          Let AI craft your perfect journey. Personalized itineraries, hidden gems,
          and unforgettable experiences — all tailored just for you.
        </motion.p>

        {/* State-of-the-art Command Center */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="relative max-w-4xl mx-auto mb-12"
        >
          {/* Animated Ambient Glow */}
          <div className="absolute -inset-4 bg-primary/20 rounded-[40px] blur-3xl opacity-30 group-hover:opacity-100 transition duration-1000 animate-pulse"></div>

          <div className="relative glass-panel-strong rounded-[28px] p-2 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-3xl">
            <div className="flex flex-col md:flex-row items-stretch gap-2 p-2">
              <div className="flex-[2] flex items-center gap-4 px-6 py-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group/input">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover/input:scale-110 transition-transform">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 text-left">
                  <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70 mb-0.5">Destination</label>
                  <input
                    type="text"
                    placeholder="Where's your heart leading?"
                    className="w-full bg-transparent border-none outline-none text-lg text-foreground placeholder:text-muted-foreground/40 font-medium"
                  />
                </div>
              </div>

              <div className="flex-1 flex items-center gap-4 px-6 py-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group/input">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center group-hover/input:scale-110 transition-transform">
                  <Calendar className="w-5 h-5 text-blue-400" />
                </div>
                <div className="flex-1 text-left">
                  <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-blue-400/70 mb-0.5">Timeline</label>
                  <input
                    type="text"
                    placeholder="When?"
                    className="w-full bg-transparent border-none outline-none text-lg text-foreground placeholder:text-muted-foreground/40 font-medium"
                  />
                </div>
              </div>

              <button
                onClick={() => navigate('/itineraries')}
                className="group relative px-10 py-4 bg-primary rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300 shadow-[0_0_30px_rgba(var(--primary),0.3)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                <span className="relative z-10 font-bold text-primary-foreground flex items-center gap-3">
                  <Sparkles className="w-5 h-5" />
                  Design Trip
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="flex flex-wrap justify-center gap-8 md:gap-16"
        >
          {[
            { value: "500K+", label: "Trips Planned" },
            { value: "150+", label: "Countries" },
            { value: "4.9", label: "User Rating" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl md:text-3xl font-display font-bold text-foreground">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-muted-foreground"
        >
          <span className="text-xs uppercase tracking-widest">Scroll to explore</span>
          <ArrowDown className="w-5 h-5" />
        </motion.div>
      </motion.div>
    </section>
  );
}
