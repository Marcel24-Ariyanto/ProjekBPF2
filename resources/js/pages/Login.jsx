import LoginCard from "../components/auth/LoginCard";
import BackgroundGlow from "../components/shared/BackgroundGlow";

export default function Login() {
    return (
        <div 
            className="relative min-h-screen w-screen overflow-hidden flex items-center justify-center px-4" 
            style={{ 
                background: `linear-gradient(to bottom, #07694C 0%, #0B7A58 30%, #8DB29B 70%, #FFFFE5 100%)` 
            }}
        >
            {/* GLOW EFFECT */}
            <div className="absolute w-[700px] h-[700px] bg-white/20 blur-[140px] rounded-full" />

            {/* CONTENT */}
            <div className="relative z-10">
                <LoginCard />
            </div>
        </div>
    );
}