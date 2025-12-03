import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import DestinationsSection from "@/components/DestinationsSection";
import TripPlannerSection from "@/components/TripPlannerSection";
import AIChatTeaser from "@/components/AIChatTeaser";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <DestinationsSection />
      <TripPlannerSection />
      <AIChatTeaser />
      <Footer />
    </main>
  );
};

export default Index;
