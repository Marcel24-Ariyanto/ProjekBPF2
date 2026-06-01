export default function FeatureCards() {

    return (
        <section
            id="reservasi"
            className="
                bg-[#FFFFE5]
                px-6
                md:px-12
                py-20
            "
        >

            <div className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-10
                max-w-6xl
                mx-auto
            ">

                {/* CARD 1 */}
                <div className="
                    bg-[#F4F4F4]
                    rounded-[35px]
                    shadow-lg
                    p-10
                    text-center
                ">

                    <img
    src="/assets/img/orang.png"
    alt="orang"
    className="
        w-28
        h-28
        object-contain
        mx-auto
        mb-6
    "
/>

                    <h2 className="
                        text-3xl
                        font-bold
                    ">
                        DIGITALISASI LAPANGAN
                    </h2>

                    <p className="
                        text-gray-600
                        mt-4
                        text-lg
                    ">
                        Lapangan dapat direservasi
                        melalui website ini.
                    </p>

                </div>

                {/* CARD 2 */}
                <div className="
                    bg-[#F4F4F4]
                    rounded-[35px]
                    shadow-lg
                    p-10
                    text-center
                ">

                    <img
    src="/assets/img/lapangan.png"
    alt="Lapangan"
    className="
        w-28
        h-28
        object-contain
        mx-auto
        mb-6
    "
/>

                    <h2 className="
                        text-3xl
                        font-bold
                    ">
                        GOR GARUDA 99 ONLINE
                    </h2>

                    <p className="
                        text-gray-600
                        mt-4
                        text-lg
                    ">
                        Website dapat diakses
                        kapan saja.
                    </p>

                </div>

            </div>

        </section>
    );
}