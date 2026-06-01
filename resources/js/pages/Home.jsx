import Navbar from "../components/guest/Navbar";
import HeroSection from "../components/guest/HeroSection";
import FeatureCards from "../components/guest/FeatureCards";
import JadwalSection from "../components/guest/JadwalSection";
import ContactSection from "../components/guest/ContactSection";
import Footer from "../components/guest/Footer";

export default function Home() {

    return (
        <div className="w-full overflow-hidden relative">

            {/* HERO + NAVBAR */}
            <section
                className="
                    w-full
                    min-h-screen
                    relative
                    overflow-hidden
                    bg-cover
                    bg-center
                    bg-no-repeat
                    bg-[#07694C]
                "
                style={{
                    backgroundImage:
                        "url('/assets/background/backgroundGuest.png')"
                }}
            >

                {/* Overlay biar text lebih jelas di HP */}
                <div className="absolute inset-0 bg-black/20"></div>

                {/* Content */}
                <div className="relative z-10">

                    <Navbar />

                    <HeroSection />

                </div>

            </section>

            {/* CONTENT */}
            <FeatureCards />

            <JadwalSection />

            <ContactSection />

            <Footer />

        </div>
    );
}