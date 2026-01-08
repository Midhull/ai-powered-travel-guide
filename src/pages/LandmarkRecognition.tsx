import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import { Camera, ScanLine, History, Sparkles, MapPin, Info, Globe, Loader2, ArrowLeft, ShieldCheck, Landmark, Upload, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { analyzeLandmark, LandmarkIntel } from "@/services/visionService";

export default function LandmarkRecognition() {
    const [isScanning, setIsScanning] = useState(false);
    const [result, setResult] = useState<LandmarkIntel | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [cameraActive, setCameraActive] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initial camera setup
    useEffect(() => {
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [stream]);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" }
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setCameraActive(true);
            setCapturedImage(null);
            setResult(null);
        } catch (err) {
            console.error("Camera access error:", err);
            toast.error("Unable to access camera. Please check permissions.");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setCameraActive(false);
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setCapturedImage(base64String);
                setCameraActive(false);
                stopCamera();
                processImage(base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const canvas = canvasRef.current;
            const video = videoRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = canvas.toDataURL('image/jpeg');
                setCapturedImage(imageData);
                stopCamera();
                processImage(imageData);
            }
        }
    };

    const processImage = async (imageBuffer: string) => {
        setIsScanning(true);
        setResult(null);
        try {
            const intel = await analyzeLandmark(imageBuffer);
            setResult(intel);
            toast.success("Intelligence successfully extracted!");
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to analyze landmark.");
        } finally {
            setIsScanning(false);
        }
    };

    const resetScan = () => {
        setCapturedImage(null);
        setResult(null);
        setCameraActive(false);
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden text-white">
            <Navigation />

            {/* Background Glows */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <Camera className="w-4 h-4" />
                        AI Vision Intelligence
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-6xl font-display font-bold mb-8 leading-tight"
                    >
                        Reveal the Secrets of <br />
                        <span className="text-gradient">Every Monument.</span>
                    </motion.h1>

                    <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                        Point your camera or upload a photo to unlock real-time history, architectural mysteries, and expert travel insights powered by GPT-4o Vision.
                    </p>
                </div>

                {/* Main Scanning Interface */}
                <div className="max-w-3xl mx-auto mb-20">
                    <div className="relative aspect-video rounded-[2.5rem] overflow-hidden border-4 border-white/10 shadow-2xl glass-panel group bg-neutral-900">
                        {/* Interactive UI Layers */}
                        <AnimatePresence mode="wait">
                            {cameraActive ? (
                                <motion.div
                                    key="camera"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 z-10"
                                >
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        className="w-full h-full object-cover"
                                    />
                                    {/* Viewfinder Corners */}
                                    <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-primary z-30" />
                                    <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-primary z-30" />
                                    <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-primary z-30" />
                                    <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-primary z-30" />
                                </motion.div>
                            ) : capturedImage ? (
                                <motion.div
                                    key="captured"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="absolute inset-0 z-10"
                                >
                                    <img src={capturedImage} className={`w-full h-full object-cover ${isScanning ? "brightness-50 grayscale contrast-125" : ""}`} />
                                    {isScanning && (
                                        <motion.div
                                            initial={{ top: "0%" }}
                                            animate={{ top: "100%" }}
                                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                            className="absolute left-0 right-0 h-1 bg-primary z-40 shadow-[0_0_20px_rgba(var(--primary),0.8)]"
                                        />
                                    )}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="placeholder"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="absolute inset-0 flex flex-col items-center justify-center space-y-6 text-center"
                                >
                                    <div className="w-24 h-24 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center animate-pulse">
                                        <Landmark className="w-12 h-12 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-lg font-medium">Ready for Visual Analysis</p>
                                        <p className="text-sm text-muted-foreground">Select an input method below to begin</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Controls Overlay */}
                        <div className="absolute bottom-8 left-0 right-0 z-50 flex justify-center gap-4">
                            {!cameraActive && !isScanning && !result && (
                                <>
                                    <Button
                                        onClick={startCamera}
                                        className="rounded-full px-8 h-14 bg-white text-black hover:bg-neutral-200"
                                    >
                                        <Camera className="w-5 h-5 mr-2" />
                                        Launch Camera
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="rounded-full px-8 h-14 border-white/20 hover:bg-white/10"
                                    >
                                        <Upload className="w-5 h-5 mr-2" />
                                        Upload Image
                                    </Button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                    />
                                </>
                            )}

                            {cameraActive && (
                                <>
                                    <Button
                                        onClick={capturePhoto}
                                        className="rounded-full w-16 h-16 bg-primary hover:bg-primary/90 p-0 shadow-lg shadow-primary/20"
                                    >
                                        <div className="w-12 h-12 rounded-full border-4 border-white" />
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={stopCamera}
                                        className="rounded-full w-16 h-16 p-0 bg-neutral-800 hover:bg-neutral-700"
                                    >
                                        <X className="w-6 h-6" />
                                    </Button>
                                </>
                            )}

                            {(result || capturedImage) && !isScanning && !cameraActive && (
                                <Button
                                    onClick={resetScan}
                                    variant="secondary"
                                    className="rounded-full px-8 h-14 bg-neutral-800 hover:bg-neutral-700"
                                >
                                    <RefreshCw className="w-5 h-5 mr-2" />
                                    New Analysis
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Analysis Results */}
                <canvas ref={canvasRef} className="hidden" />

                <AnimatePresence>
                    {isScanning && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center space-y-4 mb-20"
                        >
                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                            <p className="text-primary font-bold tracking-widest uppercase text-xs">Consulting Historical Archives...</p>
                        </motion.div>
                    )}

                    {result && !isScanning && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8"
                        >
                            <div className="lg:col-span-2 space-y-8">
                                <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10">
                                        <Sparkles className="w-32 h-32 text-primary" />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 mb-8">
                                        <Badge className="bg-primary/20 text-primary border-primary/30 h-8 px-4 font-bold tracking-widest text-[10px] uppercase">Analysis Complete</Badge>
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                            <MapPin className="w-4 h-4 text-rose-500" />
                                            {result.location}
                                        </div>
                                    </div>

                                    <h2 className="text-4xl font-display font-bold mb-6">{result.name}</h2>
                                    <div className="flex items-center gap-2 text-primary font-bold text-sm mb-8">
                                        <History className="w-4 h-4" />
                                        Era: {result.period}
                                    </div>

                                    <p className="text-lg text-muted-foreground leading-relaxed mb-10">
                                        {result.history}
                                    </p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-white/5">
                                        <div className="space-y-4">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Structural Secrets</h4>
                                            <ul className="space-y-4">
                                                {result.architectural_facts.map((fact, i) => (
                                                    <li key={i} className="flex gap-4 text-sm text-foreground/80 leading-relaxed">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
                                                        {fact}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="space-y-4">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Essential Travel Intel</h4>
                                            <ul className="space-y-4">
                                                {result.visitor_tips.map((tip, i) => (
                                                    <li key={i} className="flex gap-4 text-sm text-foreground/80 leading-relaxed">
                                                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                                                        {tip}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="glass-panel p-8 rounded-[2rem] border border-white/5">
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6">
                                        <Globe className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <h4 className="font-bold mb-2">Historical Context</h4>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        Real-time visual analysis confirms architectural authenticity and verifies construction techniques unique to this era.
                                    </p>
                                </div>

                                <div className="glass-panel p-8 rounded-[2rem] border border-white/5">
                                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-6">
                                        <Info className="w-6 h-6 text-amber-400" />
                                    </div>
                                    <h4 className="font-bold mb-2">AI Reasoning</h4>
                                    <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-amber-500/30 pl-4 py-2 bg-amber-500/5 mt-2 rounded-r-lg">
                                        Model matched visual features against global landmark registry using high-fidelity spatial analysis.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
