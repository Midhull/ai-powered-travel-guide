import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";

const sampleConversation = [
  {
    role: "assistant",
    content: "Hi there! 👋 I'm your AI travel companion. Where would you like to explore?",
  },
  {
    role: "user",
    content: "I want a beach vacation in December with good weather and culture",
  },
  {
    role: "assistant",
    content: "Great choice! For December, I'd recommend **Goa, India** or **Thailand's islands**. Both offer warm weather, beautiful beaches, and rich cultural experiences. Would you like me to compare these destinations or create a sample itinerary?",
  },
];

export default function AIChatTeaser() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [inputValue, setInputValue] = useState("");

  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="container mx-auto px-4" ref={ref}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 text-primary text-sm font-medium uppercase tracking-wider mb-4">
              <Bot className="w-4 h-4" />
              AI Travel Assistant
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
              Ask Anything, <span className="text-gradient">Anytime</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Our AI assistant is your personal travel expert. Get instant answers about destinations, 
              visa requirements, local customs, budget planning, and so much more — 24/7.
            </p>

            <ul className="space-y-4">
              {[
                "Instant destination recommendations",
                "Real-time travel advice & tips",
                "Budget optimization suggestions",
                "Local experience recommendations",
              ].map((item, index) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-muted-foreground">{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Chat Interface Preview */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-panel-strong rounded-3xl overflow-hidden"
          >
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-border flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">WandrAI Assistant</h4>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Online • Ready to help
                </span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="p-6 space-y-4 h-[350px] overflow-y-auto scrollbar-hide">
              {sampleConversation.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.5 + index * 0.2 }}
                  className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    message.role === "assistant" ? "bg-primary/20" : "bg-secondary"
                  }`}>
                    {message.role === "assistant" ? (
                      <Bot className="w-4 h-4 text-primary" />
                    ) : (
                      <User className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                    message.role === "assistant"
                      ? "bg-muted text-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask me anything about travel..."
                  className="flex-1 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary outline-none transition-colors text-foreground placeholder:text-muted-foreground"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center"
                >
                  <Send className="w-5 h-5 text-primary-foreground" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
