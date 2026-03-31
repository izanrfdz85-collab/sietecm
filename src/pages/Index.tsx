import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ShowsGrid from "@/components/ShowsGrid";
import ProgramSchedule from "@/components/ProgramSchedule";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <ShowsGrid />
      <ProgramSchedule />
      <Footer />
    </div>
  );
};

export default Index;
