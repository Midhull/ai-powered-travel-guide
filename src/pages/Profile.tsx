import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Mail, ShieldCheck, User as UserIcon, Cog, Sparkles } from "lucide-react";

const Profile = () => {
    const { user, updateProfile, isAuthenticated } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({ name: "", bio: "", avatar_url: "", preferences: {} as any });

    useEffect(() => { 
        if (user) setFormData({ 
            name: user.name, 
            bio: user.bio || "", 
            avatar_url: user.avatar_url || "", 
            preferences: user.travel_preferences || {} 
        }); 
    }, [user]);

    const handleSave = async () => {
        setIsLoading(true);
        // Destructure to remove the 'preferences' key that is not in the DB
        const { preferences, ...coreData } = formData;
        
        const res = await updateProfile({ 
            ...coreData, 
            travel_preferences: preferences 
        });

        if (res.success) { 
            toast.success("Identity Sync Successful!"); 
            setIsEditing(false); 
        } else { 
            toast.error("Sync Failed", { description: res.error }); 
        }
        setIsLoading(false);
    };

    if (!isAuthenticated) return null;

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-foreground font-sans selection:bg-primary/30">
            <Navigation />
            <main className="pt-32 pb-20 px-8 max-w-6xl mx-auto space-y-12">
                <section className="glass-panel-strong p-12 rounded-[40px] border border-white/10 flex flex-col md:flex-row items-center justify-between shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -mr-48 -mt-48 transition-all duration-1000 group-hover:bg-primary/10" />
                    
                    <div className="flex items-center gap-10 relative z-10">
                        <Avatar className="w-44 h-44 border-4 border-primary/20 ring-8 ring-primary/5 shadow-2xl transition-transform duration-500 group-hover:scale-105">
                            <AvatarImage src={formData.avatar_url || `https://avatar.vercel.sh/${user?.email}`} />
                            <AvatarFallback className="text-5xl font-bold bg-primary/10 text-primary">{user?.name?.[0]}</AvatarFallback>
                        </Avatar>
                        
                        <div>
                            <h1 className="text-6xl font-display font-bold text-white tracking-tighter mb-4">{user?.name}</h1>
                            <div className="flex flex-wrap items-center gap-5">
                                <span className="text-white/40 text-sm flex items-center gap-2 font-medium bg-white/5 py-1.5 px-4 rounded-full border border-white/5 tracking-tight">
                                    <Mail className="w-4 h-4 text-primary"/> {user?.email}
                                </span>
                                <span className="px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-[0.2em] border border-primary/20 flex items-center gap-2 shadow-lg shadow-primary/5 font-sans">
                                    <ShieldCheck className="w-3.5 h-3.5"/> Verified Identity
                                </span>
                            </div>
                        </div>
                    </div>

                    <Button 
                        variant={isEditing ? "hero" : "outline"} 
                        className="px-16 h-16 rounded-3xl font-bold transition-all active:scale-95 shadow-2xl shadow-primary/10 text-lg relative z-10 min-w-[220px]" 
                        onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                    >
                        {isLoading ? "Auditing DB..." : isEditing ? "Push Changes" : "Edit Profile"}
                    </Button>
                </section>

                <Tabs defaultValue="id" className="space-y-8">
                    <TabsList className="bg-white/5 border border-white/10 p-1.5 rounded-[24px] h-16 w-full md:w-auto backdrop-blur-xl">
                        <TabsTrigger value="id" className="px-14 h-full rounded-[18px] data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl transition-all font-bold text-sm tracking-tight flex items-center gap-2">
                            <UserIcon className="w-4 h-4" /> Identity Details
                        </TabsTrigger>
                        <TabsTrigger value="travel" className="px-14 h-full rounded-[18px] data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl transition-all font-bold text-sm tracking-tight flex items-center gap-2">
                            <Cog className="w-4 h-4" /> Cloud Style
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="id" className="focus-visible:outline-none">
                        <Card className="glass-panel border-white/10 rounded-[40px] p-12 space-y-12 shadow-inner">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-4">
                                    <Label className="text-primary text-[11px] font-bold uppercase ml-2 tracking-widest font-sans">Public Identity</Label>
                                    <Input 
                                        value={formData.name} 
                                        disabled={!isEditing} 
                                        onChange={e => setFormData({...formData, name: e.target.value})} 
                                        className="bg-white/[0.03] border-white/10 h-16 rounded-[24px] focus:ring-1 ring-primary/40 px-6 text-xl font-medium transition-all" 
                                    />
                                </div>
                                <div className="space-y-4">
                                    <Label className="text-primary text-[11px] font-bold uppercase ml-2 tracking-widest font-sans">System Access</Label>
                                    <Input 
                                        value={user?.role?.toUpperCase()} 
                                        disabled 
                                        className="bg-white/[0.02] border-white/10 h-16 rounded-[24px] opacity-40 font-mono tracking-widest text-lg px-6 cursor-not-allowed" 
                                    />
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <Label className="text-primary text-[11px] font-bold uppercase ml-2 tracking-widest font-sans">Biographical Data</Label>
                                <textarea 
                                    value={formData.bio} 
                                    disabled={!isEditing} 
                                    onChange={e => setFormData({...formData, bio: e.target.value})} 
                                    className="w-full h-48 bg-white/[0.03] border border-white/10 rounded-[32px] p-8 outline-none resize-none focus:ring-1 ring-primary/40 transition-all font-medium text-white/80 text-xl leading-relaxed" 
                                    placeholder="Enter your exploration philosophy and biographical background..." 
                                />
                            </div>
                        </Card>
                    </TabsContent>

                    <TabsContent value="travel">
                        <Card className="glass-panel border-white/10 rounded-[40px] p-12 space-y-12 shadow-inner">
                            <div className="space-y-8">
                                <Label className="text-primary text-[11px] font-bold uppercase ml-2 tracking-widest font-sans">Travel Pace</Label>
                                <div className="flex flex-wrap gap-4">
                                    {['Relaxed', 'Moderate', 'Fast'].map(p => (
                                        <Button 
                                            key={p} 
                                            variant={formData.preferences.pace === p ? "hero" : "outline"} 
                                            className="px-14 h-14 rounded-[20px] text-base font-bold transition-all shadow-xl"
                                            onClick={() => isEditing && setFormData({...formData, preferences: {...formData.preferences, pace: p}})}
                                        >
                                            {p}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </Card>
                    </TabsContent>
                </Tabs>
                <Footer />
            </main>
        </div>
    );
};
export default Profile;
