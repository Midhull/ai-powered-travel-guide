import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon, Compass, LogOut, User as UserIcon, LayoutDashboard, Sparkles, Map as MapIcon, Briefcase, Ticket } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "./ui/button";

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getNavLinks = () => {
    if (!isAuthenticated) {
      return [
        { name: "Destinations", href: "/#destinations" },
        { name: "How It Works", href: "/#how-it-works" },
        { name: "About", href: "/about" },
      ];
    }

    if (user?.role === "admin") {
      return [
        { name: "Admin Dashboard", href: "/admin", icon: LayoutDashboard },
        { name: "Hidden Gems", href: "/hidden-gems", icon: Sparkles },
        { name: "Itineraries", href: "/itineraries", icon: MapIcon },
        { name: "Transit", href: "/transit-hub", icon: Ticket },
        { name: "Packing", href: "/packing-assistance", icon: Briefcase },
      ];
    }

    return [
      { name: "My Itineraries", href: "/itineraries", icon: MapIcon },
      { name: "Hidden Gems", href: "/hidden-gems", icon: Sparkles },
      { name: "Transit", href: "/transit-hub", icon: Ticket },
      { name: "Packing", href: "/packing-assistance", icon: Briefcase },
      { name: "Profile", href: "/profile", icon: UserIcon },
    ];
  };

  const navLinks = getNavLinks();

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
        ? "glass-panel-strong py-3 shadow-2xl"
        : "bg-transparent py-5"
        }`}
    >
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 group"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors"
            >
              <Compass className="w-6 h-6 text-primary" />
            </motion.div>
            <span className="font-display text-xl font-semibold text-foreground">
              Wandr<span className="text-gradient">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <motion.div key={link.name} whileHover={{ y: -2 }}>
                {link.href.startsWith("/#") ? (
                  <a
                    href={link.href}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative group flex items-center gap-2"
                  >
                    {link.icon && <link.icon className="w-4 h-4 text-primary/50" />}
                    {link.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  </a>
                ) : (
                  <Link
                    to={link.href}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative group flex items-center gap-2"
                  >
                    {link.icon && <link.icon className="w-4 h-4 text-primary/50" />}
                    {link.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  </Link>
                )}
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <motion.button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl glass-panel hover:bg-primary/10 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5 text-primary" />
              ) : (
                <Moon className="w-5 h-5 text-primary" />
              )}
            </motion.button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="hidden lg:flex flex-col items-end mr-2 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigate("/profile")}>
                  <span className="text-xs font-bold text-foreground">{user?.name}</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold font-display">{user?.role}</span>
                </div>
                <motion.button
                  onClick={() => navigate("/profile")}
                  className="hidden sm:flex p-2 rounded-xl glass-panel hover:bg-primary/10 transition-colors border border-white/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <UserIcon className="w-5 h-5 text-primary" />
                </motion.button>
                <Button
                  variant="outline"
                  className="rounded-xl border-white/10 hover:bg-white/5 h-10 px-4"
                  onClick={logout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>
            ) : (
              <Button
                variant="hero"
                className="hidden md:flex h-10 px-6"
                onClick={() => navigate("/login")}
              >
                Sign In
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl glass-panel"
              whileTap={{ scale: 0.95 }}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            className="md:hidden glass-panel-strong mt-2 mx-4 rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
          >
            <div className="p-4 space-y-1">
              {navLinks.map((link) => (
                <div key={link.name}>
                  {link.href.startsWith("/#") ? (
                    <a
                      href={link.href}
                      className="flex items-center gap-3 py-4 px-5 rounded-2xl hover:bg-white/5 transition-colors text-foreground font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.icon && <link.icon className="w-5 h-5 text-primary" />}
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="flex items-center gap-3 py-4 px-5 rounded-2xl hover:bg-white/5 transition-colors text-foreground font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.icon && <link.icon className="w-5 h-5 text-primary" />}
                      {link.name}
                    </Link>
                  )}
                </div>
              ))}
              <div className="pt-4 mt-2 border-t border-white/5">
                {isAuthenticated ? (
                  <Button variant="ghost" className="w-full h-14 rounded-2xl text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 justify-start px-5 font-bold" onClick={logout}>
                    <LogOut className="w-5 h-5 mr-3" /> Logout
                  </Button>
                ) : (
                  <Button variant="hero" className="w-full h-14 rounded-2xl font-bold" onClick={() => navigate("/login")}>
                    Sign In to Unlock
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
