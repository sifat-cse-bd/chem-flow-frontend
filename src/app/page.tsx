import CTASection from "@/components/landing/CTASection";
import FeaturesGrid from "@/components/landing/FeatureGrid";
import Footer from "@/components/landing/Footer";
import HeroSection from "@/components/landing/HeroSection";
import Navbar from "@/components/landing/Navbar";
import SplashScreen from "@/components/landing/SplashScreen";

export default function Home() {
  return (
    <>
      <SplashScreen />
      <Navbar />
      <HeroSection />
      <FeaturesGrid />
      <CTASection />
      <Footer /></>
  );
}

