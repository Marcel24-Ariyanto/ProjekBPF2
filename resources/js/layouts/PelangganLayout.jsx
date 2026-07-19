import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import PelangganSidebar from '../components/pelanggan/Sidebar'; // Menggunakan Sidebar khusus Pelanggan
import Header from '../components/admin/Header'; // Header di-reuse karena isinya dinamis global

export default function PelangganLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        // Mengunci viewport agar scrollbar konten utama terisolasi dengan baik (Sama konsisten seperti AdminLayout)
        <div className="h-screen w-screen bg-[#F8F9FA] flex flex-col md:flex-row antialiased text-gray-800 overflow-hidden">
            
            {/* Sidebar Pelanggan (Fixed di kiri pada desktop, melayang di mobile) */}
            <PelangganSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Konten Sisi Kanan */}
            {/* md:pl-64 disesuaikan dengan lebar Sidebar agar tidak menutupi area utama */}
            <div className="flex-1 flex flex-col min-w-0 md:pl-64 h-full overflow-hidden">
                
                {/* Header khusus Mobile */}
                <Header onMenuClick={() => setIsSidebarOpen(true)} />
                
                {/* Area Konten Utama Dashboard Pelanggan */}
                <main className="p-4 md:p-8 flex-1 overflow-y-auto focus:outline-none">
                    <Outlet /> 
                </main>
            </div>
        </div>
    );
}