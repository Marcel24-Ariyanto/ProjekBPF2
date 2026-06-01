import React from 'react';
import StatCard from '../../components/admin/StatCard';
import RevenueChart from '../../components/admin/RevenueChart';
import StatusChart from '../../components/admin/StatusChart';
import ReservationTable from '../../components/admin/ReservationTable';

export default function Dashboard() {
    return (
        <> {/* 👈 Cukup gunakan fragment, HAPUS <AdminLayout> dari sini */}
            {/* Judul & Tanggal Dashboard */}
            <div className="mb-6">
                <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">Admin Dashboard</h1>
                <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Kamis, 21 Januari 2026</p>
            </div>

            {/* GRID BLOK KARTU UTAMA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
                <StatCard 
                    title="Total Reservasi Hari Ini" 
                    value="37" 
                    subtext="37 bookings total." 
                    icon="📅" 
                    iconBg="bg-green-50 text-green-600"
                />
                <StatCard 
                    title="Total Jam Reservasi Hari Ini" 
                    value="74 Jam" 
                    subtext="Across all courts." 
                    icon="🕒" 
                    iconBg="bg-blue-50 text-blue-600"
                />
                <StatCard 
                    title="Total Uang Masuk Hari Ini" 
                    value="Rp 1.480.000" 
                    subtext="Confirmed income." 
                    icon="💵" 
                    iconBg="bg-emerald-50 text-emerald-600"
                />
                <StatCard 
                    title="Pesanan Masuk Hari Ini" 
                    value="5 Pesanan" 
                    subtext="Awaiting review." 
                    icon="🔔" 
                    iconBg="bg-amber-50 text-amber-500"
                />
            </div>

            {/* SEKSI GRAFIK & DIAGRAM DONUT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2">
                    <RevenueChart />
                </div>
                <div>
                    <StatusChart />
                </div>
            </div>

            {/* SEKSI DAFTAR TABEL */}
            <div className="mb-4">
                <ReservationTable />
            </div>
        </>
    );
}