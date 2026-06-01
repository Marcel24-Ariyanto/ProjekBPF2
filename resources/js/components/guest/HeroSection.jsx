export default function HeroSection() {

    return (
        <section
            id="beranda"
            className="
                min-h-[calc(100vh-80px)]
                px-6
                md:px-12
                py-10
                flex
                flex-col
                lg:flex-row
                items-center
                justify-center
                lg:justify-between
                gap-10
            "
        >

            {/* LEFT CONTENT */}
            <div className="
                max-w-xl
                z-10
                text-center
                lg:text-left
            ">

               <h1 className="text-white text-4xl md:text-6xl font-bold leading-tight">
    SELAMAT DATANG DI <span className="text-yellow-300">GOR GARUDA 99</span>
</h1>

                
                <p className="
                    text-white/80
                    mt-6
                    text-base
                    md:text-lg
                    leading-relaxed
                ">
                    Sistem reservasi lapangan badminton
                    modern yang memudahkan pelanggan
                    melakukan booking secara online
                    kapan saja dan dimana saja.
                </p>

                <button className="
                    mt-10
                    bg-[#2A8854]
                    hover:scale-105
                    transition
                    duration-300
                    text-yellow-300
                    px-6
                    md:px-10
                    py-4
                    md:py-5
                    rounded-full
                    text-lg
                    md:text-2xl
                    font-semibold
                    shadow-lg
                ">
                    LIHAT JADWAL LAPANGAN
                </button>

            </div>

            {/* RIGHT SIDE */}
            <div className="
                relative
                w-full
                max-w-[500px]
                h-[300px]
                md:h-[500px]
            ">

                <div className="
                    absolute
                    top-10
                    left-20
                    w-32
                    md:w-40
                    h-32
                    md:h-40
                    bg-white/20
                    rounded-full
                    blur-3xl
                "></div>

                <div className="
                    absolute
                    bottom-20
                    left-10
                    w-24
                    md:w-32
                    h-24
                    md:h-32
                    bg-white/10
                    rounded-full
                    blur-2xl
                "></div>

            </div>

        </section>
    );
}