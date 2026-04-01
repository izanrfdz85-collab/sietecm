import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ShowsGrid from "@/components/ShowsGrid";
import ProgramSchedule from "@/components/ProgramSchedule";
import NewsSection from "@/components/NewsSection";
import LiveSection from "@/components/LiveSection";
import ALaCartaSection from "@/components/ALaCartaSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <LiveSection />
      <ALaCartaSection />
      <ShowsGrid />
      <ProgramSchedule />
      <NewsSection />
      <Footer />
    </div>
  );
};

export default Index;
