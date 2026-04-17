import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import { streamChatResponse, Message } from "@/services/chatAssistant";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function AIChatTeaser() {
  const ref = useRef(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi there! 👋 I'm your AI travel companion. Where would you like to explore?",
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    if (!isAuthenticated) {
      toast.info("Please sign in to chat", {
        description: "Join our community of explorers to unlock real-time assistance.",
      });
      navigate("/login", { state: { from: "/" } });
      return;
    }

    const currentInput = inputValue;
    const userMessage: Message = { role: "user", content: currentInput };
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Small artificial delay to show thinking state for UX
      const response = await streamChatResponse([...messages, userMessage]);
      
      // Typewriter effect for "Real-Time" feel
      const assistantMessage: Message = { role: "assistant", content: "" };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);

      let currentText = "";
      const words = response.split(" ");
      
      for (let i = 0; i < words.length; i++) {
        currentText += words[i] + (i === words.length - 1 ? "" : " ");
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: currentText };
          return updated;
        });
        // Faster typewriter for better UX
        await new Promise(resolve => setTimeout(resolve, 20)); 
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "I'm having a little trouble connecting. Could you check your internet and try again?" }]);
      setIsLoading(false);
    }
  };

  return (
    <section id="assistant" className="py-24 md:py-32 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl opacity-50" />
      </div>

      <div className="container mx-auto px-4" ref={ref}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-6">
              <Sparkles className="w-3 h-3" />
              Intelligence Layer
            </div>
            <h2 className="font-display text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              A Private Concierge <br />
              <span className="text-gradient">In Your Pocket</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Experience travel without the friction. Our AI assistant manages the complexities of trip planning,
              from cultural etiquette and visa requirements to discovering the city's best-kept secrets — all in real-time.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                "Destination Deep-dives",
                "Cultural Nuances & Etiquette",
                "Real-time Safety Alerts",
                "Budget Optimization Tips",
              ].map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Chat Interface */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="glass-panel-strong rounded-[32px] overflow-hidden border border-white/10 shadow-2xl relative"
          >
            {/* Chat Header */}
            <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center ring-1 ring-primary/30">
                  <Bot className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">WandrAI Assistant</h4>
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Live Concierge Online
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex gap-1">
                {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-muted-foreground/30" />)}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="p-8 space-y-6 h-[450px] overflow-y-auto scrollbar-hide bg-gradient-to-b from-transparent to-black/10">
              <AnimatePresence mode="popLayout" initial={false}>
                {messages.map((message, index) => (
                  <motion.div
                    key={`${index}-${message.role}`}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex gap-4 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${message.role === "assistant" ? "bg-primary/20 ring-1 ring-primary/20" : "bg-card border border-white/10"
                      }`}>
                      {message.role === "assistant" ? (
                        <Bot className="w-5 h-5 text-primary" />
                      ) : (
                        <User className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className={`max-w-[85%] px-5 py-3 rounded-2xl leading-relaxed text-sm ${message.role === "assistant"
                      ? "bg-card/50 text-foreground border border-white/5"
                      : "bg-primary text-primary-foreground shadow-xl shadow-primary/10"
                      }`}>
                      <p>{message.content}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center animate-pulse">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div className="bg-card/50 px-5 py-3 rounded-2xl border border-white/5 flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">Thinking</span>
                    <div className="flex gap-1">
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 rounded-full bg-primary" />
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 rounded-full bg-primary" />
                      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 rounded-full bg-primary" />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-6 border-t border-white/5 bg-white/[0.01]">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative group">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask your concierge anything..."
                    className="w-full pl-6 pr-12 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm text-foreground placeholder:text-muted-foreground/50"
                  />
                  <Sparkles className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30 group-focus-within:text-primary transition-colors" />
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  disabled={isLoading}
                  className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 disabled:opacity-50 transition-all"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 text-primary-foreground animate-spin" /> : <Send className="w-6 h-6 text-primary-foreground" />}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
