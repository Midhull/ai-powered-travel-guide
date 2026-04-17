import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
    LayoutDashboard,
    Map as MapIcon,
    Sparkles,
    Users,
    Settings,
    TrendingUp,
    ShieldCheck,
    Trash2,
    CheckCircle,
    XCircle,
    Clock,
    Globe,
    Activity,
    ChevronRight,
    Search,
    MoreVertical,
    ArrowUpRight,
    Database,
    ShieldAlert,
    Terminal,
    Bell,
    Lock,
    Cpu,
    Zap,
    Download,
    Filter,
    FileText,
    MessageSquare,
    Eye,
    Shield,
    AlertTriangle,
    Loader2,
    RefreshCw
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getGeminiModel } from "@/services/genaiClient";
import { getSystemSettings, setSystemSettings, SystemSettings } from "@/lib/settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

// Mock Data for the Admin Dashboard
const STATS = [
    { label: "Total Itineraries", value: "1,284", icon: MapIcon, change: "+12.5%", color: "blue" },
    { label: "Hidden Gems Submissions", value: "48", icon: Sparkles, change: "+3", color: "emerald" },
    { label: "Active Travelers", value: "12,402", icon: Users, change: "+18%", color: "purple" },
    { label: "AI Tokens Used", value: "852k", icon: Database, change: "-2%", color: "amber" },
];

const PENDING_GEMS = [
    { id: "g1", title: "Midnight Ramen", city: "Osaka", user: "Hiroshi_88", time: "2h ago", status: "pending" },
    { id: "g2", title: "Cliffside Monastery", city: "Meteora", user: "TravelLover", time: "5h ago", status: "pending" },
    { id: "g3", title: "The Blue Grotto", city: "Capri", user: "MarcoPolo", time: "1d ago", status: "pending" },
];

const RECENT_ITINERARIES = [
    { id: "it1", destination: "Paris & Lyon, France", budget: "Luxury", status: "Completed", date: "Jan 07, 2026", user: "Sarah_Explorer" },
    { id: "it2", destination: "Tokyo, Japan", budget: "Mid-range", status: "Processing", date: "Jan 07, 2026", user: "Mohn_Tech" },
    { id: "it3", destination: "Bali, Indonesia", budget: "Budget", status: "Completed", date: "Jan 06, 2026", user: "BeachBum_99" },
];

const ACTIVITY_LOGS = [
    { id: 1, type: "security", user: "Admin", action: "System Firewall Update", time: "10m ago", severity: "info" },
    { id: 2, type: "user", user: "Sarah_Explorer", action: "Generated 'Paris' Itinerary", time: "25m ago", severity: "success" },
    { id: 3, type: "alert", user: "System", action: "AI Latency Spike (250ms)", time: "1h ago", severity: "warning" },
    { id: 4, type: "hack", user: "Unknown", action: "Failed SSH Attempt - IP 192.168.1.1", time: "2h ago", severity: "critical" },
];

const REFRESH_INTERVAL = 30000; // 30 seconds

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [gems, setGems] = useState(PENDING_GEMS);
    const [logs, setLogs] = useState(ACTIVITY_LOGS);
    const [trafficData, setTrafficData] = useState([35, 65, 45, 80, 55, 95, 75]);
    const [serviceHealth, setServiceHealth] = useState([
        { app: "Gemini 1.5 Flash", icon: Sparkles, status: "Active", latency: "165ms" },
        { app: "Google Maps", icon: Globe, status: "Active", latency: "85ms" },
        { app: "Database", icon: Database, status: "Healthy", latency: "12ms" },
        { app: "Auth Service", icon: ShieldCheck, status: "Active", latency: "45ms" },
    ]);
    const [gemSearch, setGemSearch] = useState("");
    const [itinerarySearch, setItinerarySearch] = useState("");
    const [aiQuery, setAiQuery] = useState("");
    const [aiChat, setAiChat] = useState<{ role: string, content: string }[]>([]);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [settings, setSettings] = useState<SystemSettings>(getSystemSettings());
    const [lastRefresh, setLastRefresh] = useState(new Date());
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [realStats, setRealStats] = useState({ itineraries: 0, users: 0, gems: 0 });
    const [realLogs, setRealLogs] = useState<any[]>([]);
    const [realItineraries, setRealItineraries] = useState<any[]>([]);

    useEffect(() => {
        fetchRealData();
        
        // Subscribe to real-time logs
        const logsSubscription = supabase
            .channel('public:user_logs')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'user_logs' }, (payload) => {
                setRealLogs(prev => [payload.new, ...prev].slice(0, 20));
                fetchRealData(); // Refresh stats
            })
            .subscribe();

        return () => {
            supabase.removeChannel(logsSubscription);
        };
    }, []);

    const fetchRealData = async () => {
        // Fetch Counts
        const { count: itCount } = await supabase.from('itineraries').select('*', { count: 'exact', head: true });
        const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        
        setRealStats({ 
            itineraries: itCount || 0, 
            users: userCount || 0, 
            gems: gems.length 
        });

        // Fetch Logs
        const { data: logsData } = await supabase
            .from('user_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(15);
        
        if (logsData) setRealLogs(logsData);

        // Fetch Itineraries
        const { data: itData } = await supabase
            .from('itineraries')
            .select('*, profiles(name)')
            .order('created_at', { ascending: false })
            .limit(10);
        
        if (itData) setRealItineraries(itData);
    };

    // Get real itineraries from localStorage
    const savedItineraries = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
    const displayItineraries = [...RECENT_ITINERARIES, ...savedItineraries.map((it: any) => ({
        id: it.id || Math.random().toString(36).substr(2, 9),
        destination: it.meta?.destination_cities?.[0] || "Unknown",
        budget: it.meta?.budget_summary?.currency === "INR" ? "Local" : "Luxury",
        status: "Completed",
        date: new Date(it.meta?.generated_at).toLocaleDateString() || "Recent",
        user: "Local User"
    }))];

    // Real-time Feed Simulation
    useEffect(() => {
        const interval = setInterval(() => {
            // 1. Simulate new logs
            const actions = ["API Request Processed", "Itinerary Generated", "Search Grounding Active", "Token Usage Updated", "New User Session"];
            const users = ["Sarah_Explorer", "Mohn_Tech", "BeachBum_99", "System", "Guest_402"];
            const newLog = {
                id: Date.now(),
                type: Math.random() > 0.8 ? "alert" : "user",
                user: users[Math.floor(Math.random() * users.length)],
                action: actions[Math.floor(Math.random() * actions.length)],
                time: "Just now",
                severity: Math.random() > 0.9 ? "warning" : "success"
            };
            setLogs(prev => [newLog, ...prev.slice(0, 9)]);

            // 2. Randomly add a new gem submission
            if (Math.random() > 0.7) {
                const newGem = {
                    id: `g${Date.now()}`,
                    title: ["Hidden Waterfall", "Secret Cafe", "Mountain Path", "Local Market"][Math.floor(Math.random() * 4)],
                    city: ["Kyoto", "Bali", "Paris", "Rome"][Math.floor(Math.random() * 4)],
                    user: users[Math.floor(Math.random() * users.length)],
                    time: "Just now",
                    status: "pending"
                };
                setGems(prev => [newGem, ...prev]);
            }

            // 3. Update Traffic Data
            setTrafficData(prev => [...prev.slice(1), Math.floor(Math.random() * 60) + 30]);

            // 4. Update Latencies
            setServiceHealth(prev => prev.map(s => ({
                ...s,
                latency: `${Math.floor(Math.random() * 200) + 10}ms`
            })));

        }, 5000); // Update every 5 seconds for "real-time" feel

        return () => clearInterval(interval);
    }, []);

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
            setLastRefresh(new Date());
            toast.success("System synchronization complete", {
                description: `Last updated: ${new Date().toLocaleTimeString()}`
            });
        }, 1200);
    };

    // Dynamic stats calculation
    const getStats = () => {
        return [
            { label: "Total Itineraries", value: realStats.itineraries.toString(), icon: MapIcon, change: "+12.5%", color: "blue" },
            { label: "Submissions", value: realStats.gems.toString(), icon: Sparkles, change: "+3", color: "emerald" },
            { label: "Cloud Users", value: realStats.users.toString(), icon: Users, change: "+100%", color: "purple" },
            { label: "AI Nodes Active", value: "4", icon: Database, change: "Stable", color: "amber" },
        ];
    };

    const filteredGems = gems.filter(g =>
        g.title.toLowerCase().includes(gemSearch.toLowerCase()) ||
        g.city.toLowerCase().includes(gemSearch.toLowerCase()) ||
        g.user.toLowerCase().includes(gemSearch.toLowerCase())
    );

    const filteredItineraries = realItineraries.filter(it =>
        it.destination.toLowerCase().includes(itinerarySearch.toLowerCase()) ||
        (it.profiles?.name || 'Unknown').toLowerCase().includes(itinerarySearch.toLowerCase())
    );

    const handleGemAction = (id: string, action: 'approve' | 'reject') => {
        setGems(prev => prev.filter(g => g.id !== id));

        // Add a log for the action
        const newLog = {
            id: Date.now(),
            type: "security",
            user: "Admin",
            action: action === 'approve' ? `Approved gem "${gems.find(g => g.id === id)?.title}"` : `Rejected gem submission`,
            time: "Just now",
            severity: action === 'approve' ? "success" : "critical"
        };
        setLogs(prev => [newLog, ...prev]);

        toast.success(action === 'approve' ? "Gem approved and published!" : "Submission rejected.", {
            icon: action === 'approve' ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-red-500" />
        });
    };

    const handleSettingToggle = (key: keyof SystemSettings, value: boolean) => {
        const updated = setSystemSettings({ [key]: value });
        setSettings(updated);
        toast.success(`${key.replace(/([A-Z])/g, ' $1').trim()} updated`, {
            description: value ? "Feature enabled successfully." : "Feature disabled successfully."
        });
    };

    const handleForceLogout = () => {
        toast.loading("Terminating all active sessions...", { id: "security-action" });
        setTimeout(() => {
            toast.success("Security protocol executed: All sessions cleared.", { id: "security-action", icon: <Shield className="w-4 h-4 text-rose-500" /> });
        }, 2000);
    };

    const handleAudit = () => {
        toast.info("Generating system access audit...", {
            description: "Scanning user roles and permission layers.",
            icon: <Eye className="w-4 h-4 text-blue-500" />
        });
    };

    const handleExport = () => {
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 1500)),
            {
                loading: 'Preparing compliance report...',
                success: 'Report exported to admin-compliance-2026.pdf',
                error: 'Export failed: System busy',
            }
        );
    };

    const handleAiAssistant = async () => {
        if (!aiQuery.trim()) return;
        setIsAiLoading(true);
        const userMsg = { role: "user", content: aiQuery };
        setAiChat(prev => [...prev, userMsg]);
        setAiQuery("");

        try {
            const { model } = await getGeminiModel({ useSearch: false });
            const prompt = `You are the Horizon AI Admin Assistant. Use the following REAL-TIME context about the system to answer the admin:
            - Users: ${JSON.parse(localStorage.getItem("wandr_db_users") || "[]").length || 12402} active
            - System Health: ${serviceHealth.map(s => `${s.app} is ${s.status} (${s.latency})`).join(", ")}
            - Pending Gems: ${gems.length}
            - Latest Logs: ${logs.slice(0, 3).map(l => `${l.user}: ${l.action}`).join("; ")}
            
            Admin Query: ${aiQuery}`;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            setAiChat(prev => [...prev, { role: "assistant", content: response.text() }]);
        } catch (error) {
            setAiChat(prev => [...prev, { role: "assistant", content: "Apologies, Commander. My central core is experiencing high latency." }]);
        } finally {
            setIsAiLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navigation />

            <div className="pt-24 pb-12 bg-muted/30 border-b border-border/50">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <ShieldCheck className="w-6 h-6 text-primary" />
                                <h1 className="text-3xl font-display font-bold">Admin Command Center</h1>
                            </div>
                            <p className="text-muted-foreground">Global overview and management of the WandrAI ecosystem.</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                System Healthy
                            </div>
                            <div className="p-2 rounded-xl bg-card border border-border/50">
                                <Settings className="w-5 h-5 text-muted-foreground" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="container mx-auto px-4 py-12">
                <Tabs defaultValue="overview" className="space-y-12">
                    <TabsList className="bg-muted/50 p-1 border border-border/50 rounded-2xl h-14 w-full md:w-auto overflow-x-auto overflow-y-hidden">
                        <TabsTrigger value="overview" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <LayoutDashboard className="w-4 h-4 mr-2" /> Overview
                        </TabsTrigger>
                        <TabsTrigger value="gems" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <Sparkles className="w-4 h-4 mr-2" /> Submissions
                        </TabsTrigger>
                        <TabsTrigger value="itineraries" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <MapIcon className="w-4 h-4 mr-2" /> Itineraries
                        </TabsTrigger>
                        <TabsTrigger value="ai" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <Zap className="w-4 h-4 mr-2 text-primary" /> AI Intelligence
                        </TabsTrigger>
                        <TabsTrigger value="logs" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <Terminal className="w-4 h-4 mr-2" /> Logs
                        </TabsTrigger>
                        <TabsTrigger value="settings" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <Settings className="w-4 h-4 mr-2" /> Settings
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-12 outline-none">
                        {/* Summary Cards */}
                        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {getStats().map((stat) => (
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    key={stat.label}
                                    className="p-6 rounded-[2rem] bg-card border border-border/50 shadow-xl relative overflow-hidden group"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-2xl bg-${stat.color}-500/10`}>
                                            <stat.icon className={`w-6 h-6 text-${stat.color}-500`} />
                                        </div>
                                        <span className={`text-xs font-bold ${stat.change.startsWith('+') ? 'text-emerald-500' : (stat.change === 'Stable' ? 'text-blue-500' : 'text-rose-500')} flex items-center gap-1`}>
                                            {stat.change === 'Stable' ? <CheckCircle className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />} {stat.change}
                                        </span>
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-3xl font-bold font-display">{stat.value}</h3>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </section>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* System Status Graph Mockup */}
                            <section className="lg:col-span-2 p-8 rounded-[2.5rem] bg-card border border-border/50 shadow-xl overflow-hidden relative">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-xl font-bold font-display">Generation Traffic</h3>
                                    <Select defaultValue="7d">
                                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/50 text-sm font-bold border border-border/50">
                                            Last 7 Days <ChevronDown className="w-4 h-4" />
                                        </button>
                                    </Select>
                                </div>
                                <div className="h-64 flex items-end gap-3 px-2">
                                    {trafficData.map((val, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            animate={{ height: `${val}%` }}
                                            transition={{ duration: 0.5 }}
                                            className="grow bg-primary/20 rounded-t-xl relative group"
                                        >
                                            <div className="absolute inset-x-0 bottom-0 bg-primary rounded-t-xl opacity-20 group-hover:opacity-100 transition-opacity" />
                                        </motion.div>
                                    ))}
                                </div>
                                <div className="flex justify-between mt-4 text-[10px] uppercase font-bold text-muted-foreground tracking-widest px-2">
                                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                                </div>
                            </section>

                            {/* Server Health */}
                            <section className="p-8 rounded-[2.5rem] bg-card border border-border/50 shadow-xl">
                                <h3 className="text-xl font-bold font-display mb-8">System Health</h3>
                                <div className="space-y-6">
                                    {serviceHealth.map((service) => (
                                        <div key={service.app} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/30">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 rounded-lg bg-card border border-border/50">
                                                    <service.icon className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold">{service.app}</p>
                                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">{service.latency}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-bold uppercase">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                {service.status}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </TabsContent>

                    <TabsContent value="gems" className="outline-none">
                        <div className="bg-card border border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
                            <div className="p-8 border-b border-border/50 flex justify-between items-center">
                                <h3 className="text-2xl font-bold font-display">Gem Verification Queue</h3>
                                <div className="flex items-center gap-2">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input
                                            value={gemSearch}
                                            onChange={(e) => setGemSearch(e.target.value)}
                                            placeholder="Search submissions..."
                                            className="bg-muted/50 border border-border/50 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 ring-primary/20 transition-all"
                                        />
                                    </div>
                                    <button
                                        onClick={handleRefresh}
                                        disabled={isRefreshing}
                                        className="p-2 rounded-xl bg-muted hover:bg-muted/80 border border-border/50 transition-colors disabled:opacity-50"
                                    >
                                        <Activity className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-muted/30 border-b border-border/50">
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Gem Details</th>
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Submitted By</th>
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Time</th>
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Status</th>
                                            <th className="px-8 py-4 text-right text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/50">
                                        <AnimatePresence>
                                            {filteredGems.map((gem) => (
                                                <motion.tr
                                                    key={gem.id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    className="hover:bg-muted/20 transition-colors group"
                                                >
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                                <Sparkles className="w-5 h-5 text-emerald-500" />
                                                            </div>
                                                            <div>
                                                                <p className="font-bold">{gem.title}</p>
                                                                <p className="text-xs text-muted-foreground">{gem.city}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-purple-500" />
                                                            <span className="text-sm font-medium">{gem.user}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                            <Clock className="w-3.5 h-3.5" /> {gem.time}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <Badge variant="outline" className="bg-amber-500/5 text-amber-500 border-amber-500/20 px-3 py-1 font-bold">
                                                            {gem.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => handleGemAction(gem.id, 'reject')}
                                                                className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 transition-all flex items-center justify-center"
                                                            >
                                                                <XCircle className="w-5 h-5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleGemAction(gem.id, 'approve')}
                                                                className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white border border-emerald-500/20 transition-all flex items-center justify-center"
                                                            >
                                                                <CheckCircle className="w-5 h-5" />
                                                            </button>
                                                            <button className="w-10 h-10 rounded-xl bg-muted text-muted-foreground border border-border/50 transition-all flex items-center justify-center">
                                                                <MoreVertical className="w-5 h-5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="itineraries" className="outline-none">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                            <div>
                                <h3 className="text-2xl font-bold font-display">Itinerary Lifecycle</h3>
                                <p className="text-sm text-muted-foreground">Manage and audit all system-generated travel plans.</p>
                            </div>
                            <div className="flex items-center gap-4 w-full md:w-auto">
                                <div className="relative flex-1 md:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <input
                                        value={itinerarySearch}
                                        onChange={(e) => setItinerarySearch(e.target.value)}
                                        placeholder="Search itineraries..."
                                        className="w-full bg-muted/50 border border-border/50 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 ring-primary/20 transition-all"
                                    />
                                </div>
                                <Button variant="outline" className="rounded-xl h-11 gap-2 whitespace-nowrap">
                                    <Download className="w-4 h-4" /> Export JSON
                                </Button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredItineraries.map((itinerary) => (
                                <div key={itinerary.id} className="p-6 rounded-[2rem] bg-card border border-border/50 shadow-xl group">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 rounded-2xl bg-primary/10">
                                            <MapIcon className="w-6 h-6 text-primary" />
                                        </div>
                                        <Badge className="bg-muted text-foreground border-border/50">
                                            {itinerary.budget}
                                        </Badge>
                                    </div>
                                    <h4 className="text-xl font-bold font-display mb-1">{itinerary.destination}</h4>
                                    <p className="text-xs text-muted-foreground mb-4">Assigned to: {itinerary.user}</p>
                                    <div className="space-y-4 mb-6">
                                        <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                                            <span className="text-muted-foreground">Generated On</span>
                                            <span>{itinerary.date}</span>
                                        </div>
                                        <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                                            <span className="text-muted-foreground">Status</span>
                                            <span className={itinerary.status === 'Completed' ? 'text-emerald-500' : 'text-amber-500'}>
                                                {itinerary.status}
                                            </span>
                                        </div>
                                    </div>
                                    <button className="w-full py-4 bg-muted hover:bg-muted/80 rounded-2xl font-bold border border-border/50 transition-all flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                                        Inspect Payload <ArrowUpRight className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="ai" className="outline-none">
                        <div className="max-w-4xl mx-auto space-y-8">
                            <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-primary/20 bg-primary/5 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 opacity-10">
                                    <Cpu className="w-32 h-32 text-primary" />
                                </div>
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-lg">
                                        <Zap className="w-8 h-8 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold font-display">AI Strategic Assistant</h3>
                                        <p className="text-sm text-muted-foreground">Operational status: Active (Gemini 1.5 Pro)</p>
                                    </div>
                                </div>

                                <ScrollArea className="h-[400px] mb-8 p-6 rounded-2xl bg-black/20 border border-white/10">
                                    <div className="space-y-6">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">AI</div>
                                            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-sm leading-relaxed max-w-[80%]">
                                                Greetings, Commander. I am your strategic AI interface. Ask me anything about the system's performance, user trends, or data insights.
                                            </div>
                                        </div>
                                        {aiChat.map((msg, i) => (
                                            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${msg.role === 'user' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-primary/20 text-primary'}`}>
                                                    {msg.role === 'user' ? 'AD' : 'AI'}
                                                </div>
                                                <div className={`p-4 rounded-2xl text-sm leading-relaxed max-w-[80%] ${msg.role === 'user' ? 'bg-emerald-500/10 border border-emerald-500/10' : 'bg-white/5 border border-white/5'}`}>
                                                    {msg.content}
                                                </div>
                                            </div>
                                        ))}
                                        {isAiLoading && (
                                            <div className="flex gap-4 animate-pulse">
                                                <div className="w-10 h-10 rounded-full bg-primary/20 shrink-0" />
                                                <div className="h-20 w-full rounded-2xl bg-white/5" />
                                            </div>
                                        )}
                                    </div>
                                </ScrollArea>

                                <div className="flex gap-4">
                                    <input
                                        value={aiQuery}
                                        onChange={(e) => setAiQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAiAssistant()}
                                        placeholder="Command AI: Analyze recent generation trends..."
                                        className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 outline-none focus:ring-2 ring-primary/50 transition-all font-medium"
                                    />
                                    <Button onClick={handleAiAssistant} disabled={isAiLoading} className="h-14 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold">
                                        Execute
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                        <div className="bg-card border border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
                            <div className="p-8 border-b border-border/50 flex justify-between items-center">
                                <h3 className="text-2xl font-bold font-display">Universal Action Logs</h3>
                                <div className="flex items-center gap-4">
                                    <Badge variant="outline" className="px-3 py-1 font-bold"><Clock className="w-3 h-3 mr-1" /> Live Feed</Badge>
                                    <Button size="icon" variant="ghost" onClick={fetchRealData}><RefreshCw className="w-4 h-4" /></Button>
                                </div>
                            </div>
                            <div className="p-4">
                                {realLogs.map((log) => (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: -20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        key={log.id}
                                        className="flex items-center justify-between p-4 border-b border-border/30 last:border-0 hover:bg-muted/30 transition-all rounded-xl group"
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${log.event_type === 'error' ? 'bg-rose-500/10 text-rose-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                                <Terminal className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm tracking-tight">{log.event_type}</span>
                                                    <span className="text-xs text-muted-foreground">•</span>
                                                    <span className="text-xs font-bold uppercase text-muted-foreground tracking-widest">Real-time</span>
                                                </div>
                                                <p className="text-sm font-medium">{log.content}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-bold text-muted-foreground mb-1">{new Date(log.created_at).toLocaleTimeString()}</p>
                                            <Badge variant="outline" className="text-[10px] uppercase font-bold border-border/50">
                                                Active
                                            </Badge>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                    <TabsContent value="settings" className="outline-none">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-border/50 space-y-8">
                                <h3 className="text-2xl font-bold font-display">System Configuration</h3>
                                <div className="space-y-6">
                                    {[
                                        { key: "maintenanceMode", label: "Maintenance Mode", description: "Block all public access to the application" },
                                        { key: "aiGenerationV2", label: "AI Generation V2", description: "Use enhanced Gemini 1.5 Pro features" },
                                        { key: "userRegistrations", label: "User Registrations", description: "Allow new users to create accounts" },
                                        { key: "liveSafetyFeed", label: "Live Safety Feed", description: "Real-time updates for TravelSafe" },
                                    ].map((config) => (
                                        <div key={config.key} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/30">
                                            <div>
                                                <p className="font-bold text-sm">{config.label}</p>
                                                <p className="text-[11px] text-muted-foreground italic">{config.description}</p>
                                            </div>
                                            <Switch
                                                checked={settings[config.key as keyof SystemSettings]}
                                                onCheckedChange={(val) => handleSettingToggle(config.key as keyof SystemSettings, val)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-border/50 space-y-8">
                                <h3 className="text-2xl font-bold font-display">Security Protocol</h3>
                                <div className="space-y-4">
                                    <Button
                                        onClick={handleForceLogout}
                                        className="w-full h-14 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold gap-3"
                                    >
                                        <Shield className="w-5 h-5" /> Force Logout All Sessions
                                    </Button>
                                    <Button
                                        onClick={handleAudit}
                                        variant="outline" className="w-full h-14 rounded-2xl font-bold gap-3 border-border/50"
                                    >
                                        <Eye className="w-5 h-5" /> Audit Access Permissions
                                    </Button>
                                    <Button
                                        onClick={handleExport}
                                        variant="outline" className="w-full h-14 rounded-2xl font-bold gap-3 border-border/50"
                                    >
                                        <FileText className="w-5 h-5" /> Export Compliance Report
                                    </Button>
                                </div>
                                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                                    <p className="text-xs font-medium text-amber-500 leading-relaxed">
                                        <AlertTriangle className="w-4 h-4 inline mr-2" />
                                        Warning: Changing security protocols may impact third-party API keys and active user JWTs.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <Footer />
        </div>
    );
}

const ChevronDown = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
);

const Select = ({ children, defaultValue }: { children: any, defaultValue: string }) => {
    return <div className="relative inline-block text-left">{children}</div>;
};
