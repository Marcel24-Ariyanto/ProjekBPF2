export default function JadwalSection() {

    return (
        <section
            id="jadwal"
            className="
                bg-[#FFFFE5]
                px-6
                md:px-12
                pb-20
            "
        >

            <div className="
                bg-[#F4F4F4]
                border-[5px]
                border-[#14523E]
                rounded-[40px]
                max-w-6xl
                mx-auto
                p-6
                md:p-10
                shadow-lg
            ">

                <h1 className="
                    text-4xl
                    md:text-6xl
                    font-bold
                    text-center
                    mb-10
                ">
                    JADWAL LAPANGAN
                </h1>

                <div className="overflow-x-auto">

                    <table className="
                        w-full
                        border-collapse
                    ">

                        <thead>

                            <tr className="
                                bg-[#14523E]
                                text-[#D6F15A]
                            ">

                                <th className="p-4 border">Lapangan</th>
                                <th className="p-4 border">Tanggal</th>
                                <th className="p-4 border">Jam</th>
                                <th className="p-4 border">Status</th>

                            </tr>

                        </thead>

                        <tbody className="bg-white text-center">

                            <tr>
                                <td className="p-4 border">Lapangan A</td>
                                <td className="p-4 border">20 Jan 2026</td>
                                <td className="p-4 border">18:00 - 20:00</td>
                                <td className="p-4 border text-green-700 font-bold">
                                    Tersedia
                                </td>
                            </tr>

                            <tr>
                                <td className="p-4 border">Lapangan B</td>
                                <td className="p-4 border">20 Jan 2026</td>
                                <td className="p-4 border">20:00 - 22:00</td>
                                <td className="p-4 border text-red-600 font-bold">
                                    Penuh
                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

            </div>

        </section>
    );
}