import { motion } from "framer-motion";
import { Hammer, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Maintenance() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center space-y-8">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-24 h-24 rounded-[2rem] bg-amber-500/10 flex items-center justify-center mx-auto"
                >
                    <Hammer className="w-12 h-12 text-amber-500 animate-bounce" />
                </motion.div>

                <div className="space-y-4">
                    <h1 className="text-4xl font-display font-bold tracking-tight">System Refit in Progress</h1>
                    <p className="text-muted-foreground leading-relaxed">
                        Commander, we are currently performing scheduled maintenance on our central navigation cores.
                        WandrAI will be back online shortly.
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4 text-left">
                    <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                        <TriangleAlert className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Status</p>
                        <p className="text-sm font-medium">Temporary Lockout Active</p>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    onClick={() => window.location.reload()}
                    className="text-primary hover:text-primary/80 font-bold"
                >
                    Retry Connection
                </Button>
            </div>
        </div>
    );
}
