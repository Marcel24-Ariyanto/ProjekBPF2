import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import Header from '../components/admin/Header';

export default function AdminLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        // 💡 Menggunakan 'flex md:flex-row flex-col h-screen overflow-hidden' 
        // untuk mengunci viewport agar scrollbar konten utama terisolasi dengan baik.
        <div className="h-screen w-screen bg-[#F8F9FA] flex flex-col md:flex-row antialiased text-gray-800 overflow-hidden">
            
            {/* Sidebar (Fixed di kiri pada desktop, melayang di mobile) */}
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Konten Sisi Kanan */}
            {/* 💡 Ditambahkan h-full dan overflow-y-auto di bawah agar header nempel sempurna dan hanya area main yang ter-scroll */}
            <div className="flex-1 flex flex-col min-w-0 md:pl-64 h-full overflow-hidden">
                
                {/* Header khusus Mobile (Sekarang sudah melayang aman karena dibatasi overflow kontainer ini) */}
                <Header onMenuClick={() => setIsSidebarOpen(true)} />
                
                {/* Area Konten Utama Dashboard */}
                <main className="p-4 md:p-8 flex-1 overflow-y-auto focus:outline-none">
                    <Outlet /> 
                </main>
            </div>
        </div>
    );
}