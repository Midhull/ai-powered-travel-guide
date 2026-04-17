import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Mail, Phone, MapPin, MessageSquare, Send, Github, Twitter, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function Contact() {
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        toast.loading("Sending message directly to our team...", { id: "contact-form" });

        try {
            // Using FormSubmit.co encrypted token for secure direct delivery
            const response = await fetch("https://formsubmit.co/ajax/d1d888d4444cb04ab72b7a8e4c8c9623", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                toast.success("Message Delivered!", {
                    id: "contact-form",
                    description: "Your inquiry has been sent directly to our primary inbox."
                });
                (e.target as HTMLFormElement).reset();
            } else {
                throw new Error();
            }
        } catch (error) {
            toast.error("Delivery Error", {
                id: "contact-form",
                description: "We couldn't send the message directly. Please try the email button."
            });
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navigation />

            <div className="pt-32 pb-20 container mx-auto px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                        {/* Contact Info */}
                        <div className="space-y-12">
                            <div className="space-y-6">
                                <h1 className="text-5xl font-display font-bold leading-tight">
                                    Let's Start a <span className="text-gradient">Conversation</span>
                                </h1 >
                                <p className="text-xl text-muted-foreground leading-relaxed">
                                    Whether you have a question about our features, want to partner with us, or just want to share your latest travel story, we're all ears.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {[
                                    { icon: Mail, title: "Email Us", detail: "hello.wandrai@gmail.com", sub: "Response within 24h", href: "mailto:hello.wandrai@gmail.com" },
                                    { icon: Phone, title: "Call Support", detail: "+1 (888) WANDR-AI", sub: "Mon-Fri, 9am-6pm PST" },
                                    { icon: MapPin, title: "Global HQ", detail: "101 Silicon Valley Dr.", sub: "Palo Alto, CA 94301" },
                                    { icon: MessageSquare, title: "Live Chat", detail: "Active in Portal", sub: "Available 24/7 for PRO" }
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        whileHover={item.href ? { y: -5, scale: 1.02 } : {}}
                                        className={`p-6 rounded-3xl bg-card border border-border/50 space-y-4 ${item.href ? 'cursor-pointer hover:border-primary/50 transition-colors' : ''}`}
                                        onClick={() => item.href && (window.location.href = item.href)}
                                    >
                                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                                            <item.icon className="w-6 h-6 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg">{item.title}</h3>
                                            <p className="font-medium text-foreground">{item.detail}</p>
                                            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">{item.sub}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="space-y-6 pt-12">
                                <h4 className="font-bold uppercase tracking-[0.2em] text-xs text-muted-foreground">Follow Our Journey</h4>
                                <div className="flex gap-4">
                                    {[Github, Twitter, Linkedin].map((Icon, i) => (
                                        <motion.a
                                            key={i}
                                            href="#"
                                            whileHover={{ y: -5, scale: 1.1 }}
                                            className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:border-primary/50 transition-colors"
                                        >
                                            <Icon className="w-5 h-5" />
                                        </motion.a>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-panel-strong p-10 md:p-12 rounded-[3rem] shadow-2xl relative"
                        >
                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="first_name">First Name</Label>
                                        <Input id="first_name" name="first_name" placeholder="John" className="h-14 bg-white/5 rounded-2xl" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="last_name">Last Name</Label>
                                        <Input id="last_name" name="last_name" placeholder="Doe" className="h-14 bg-white/5 rounded-2xl" required />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" name="email" type="email" placeholder="john@example.com" className="h-14 bg-white/5 rounded-2xl" required />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input id="subject" name="subject" placeholder="How can we help?" className="h-14 bg-white/5 rounded-2xl" required />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="message">Message</Label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        required
                                        className="w-full min-h-[200px] bg-white/5 border border-white/10 rounded-3xl p-6 outline-none focus:ring-2 ring-primary/50 transition-all font-medium text-foreground resize-none"
                                        placeholder="Tell us what's on your mind..."
                                    />
                                </div>

                                <Button size="lg" className="w-full h-16 rounded-[1.5rem] bg-primary hover:bg-primary/90 text-white font-bold text-lg gap-3">
                                    <Send className="w-5 h-5" /> Send Message
                                </Button>
                            </form>
                        </motion.div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
