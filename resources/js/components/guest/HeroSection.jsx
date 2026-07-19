import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Star,
    Trophy,
    Users,
    ChevronDown,
} from "lucide-react";

export default function HeroSection() {
    return (
        <section
            id="hero"
            className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-green-800"
        >
            {/* Background */}
            <div className="absolute inset-0">
                <img
                    src="/assets/img/hero.png"
                    alt="Hero"
                    className="w-full h-full object-cover opacity-20"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-green-950/90 via-green-900/80 to-green-900/60" />
            </div>

            {/* Glow */}
            <div className="absolute -top-40 -left-40 w-[450px] h-[450px] bg-yellow-400/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-green-500/20 rounded-full blur-[120px]" />

            {/* Decorative Shuttlecock */}
            <img
                src="/images/shuttlecock.png"
                className="absolute top-32 right-1/4 w-12 opacity-20 animate-bounce"
                alt=""
            />

            <img
                src="/images/shuttlecock.png"
                className="absolute bottom-44 left-1/2 w-10 opacity-10"
                alt=""
            />

            <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-20">

                <div className="grid lg:grid-cols-2 items-center gap-20 min-h-screen">

                    {/* LEFT */}

                    <div>

                        <span className="inline-flex items-center gap-2 rounded-full bg-yellow-400 text-green-900 font-semibold px-5 py-2 shadow-lg">

                            🏸 Booking Lapangan Badminton

                        </span>

                        <h1 className="mt-8 text-5xl lg:text-6xl font-black leading-tight text-white">

                            Reservasi Lapangan

                            <span className="block text-yellow-400">

                                GOR GARUDA 99

                            </span>

                        </h1>

                        <p className="mt-8 text-lg text-green-100 leading-8 max-w-xl">

                            Pesan lapangan badminton dengan mudah kapan saja.
                            Cek jadwal secara realtime, pilih lapangan favorit,
                            dan lakukan reservasi hanya dalam beberapa menit.

                        </p>

                        {/* BUTTON */}

                        <div className="flex flex-wrap gap-5 mt-10">

                            <button className="group flex items-center gap-3 rounded-full bg-yellow-400 hover:bg-yellow-300 px-8 py-4 font-bold text-green-900 transition-all duration-300 hover:scale-105 shadow-xl">

                                Reservasi Sekarang

                                <ArrowRight
                                    size={20}
                                    className="group-hover:translate-x-1 transition"
                                />

                            </button>

                            <button className="rounded-full border border-white px-8 py-4 text-white hover:bg-white hover:text-green-900 transition">

                                <a href="#jadwal">Lihat Jadwal</a>

                            </button>

                        </div>

                    </div>

                    <div className="relative flex justify-center">

                        <img
                            src="/assets/img/hero-player.png"
                            alt=""
                            className="w-[500px] drop-shadow-[0_20px_60px_rgba(0,0,0,.45)]"
                        />

                    </div>

                </div>

                

            </div>

            {/* WAVE */}

            <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">

                <svg
                    viewBox="0 0 1440 120"
                    className="w-full h-20"
                    preserveAspectRatio="none"
                >
                    <path
                        fill="#ffffff"
                        d="M0,64L80,80C160,96,320,128,480,122C640,116,800,64,960,58C1120,52,1280,96,1360,112L1440,120L1440,120L0,120Z"
                    />
                </svg>

            </div>

        </section>
    );
}

function Stat({ icon, value, label }) {
    return (
        <div className="text-center">

            <div className="flex justify-center text-yellow-400">

                {icon}

            </div>

            <h2 className="mt-3 text-4xl font-black text-white">

                {value}

            </h2>

            <p className="mt-2 text-green-100">

                {label}

            </p>

        </div>
    );
}