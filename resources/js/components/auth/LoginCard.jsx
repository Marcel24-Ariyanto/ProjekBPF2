import LogoSection from "./LogoSection";
import LoginForm from "./LoginForm";

export default function LoginCard() {

    return (
        <div className="relative z-10 flex flex-col items-center">

            <LogoSection />

            <LoginForm />

        </div>
    );
}