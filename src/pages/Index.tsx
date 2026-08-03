import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProgramSchedule from "@/components/ProgramSchedule";
import NewsSection from "@/components/NewsSection";
import LiveSection from "@/components/LiveSection";
import ALaCartaSection from "@/components/ALaCartaSection";
import AudioSection from "@/components/AudioSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <HeroSection />
        <LiveSection />
        <ALaCartaSection />
        <AudioSection />
        <ProgramSchedule />
        <NewsSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
