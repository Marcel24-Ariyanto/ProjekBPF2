import React from 'react';

export default function Header({ onMenuClick }) {
    return (
        // 💡 Menambahkan 'sticky top-0 z-40' agar navbar melayang & tetap mengikuti saat di-scroll
        <header className="sticky top-0 z-40 bg-[#053E2E] text-white px-4 py-3 flex items-center justify-between md:hidden shadow-md">
            {/* Tombol Hamburger Menu */}
            <button 
                onClick={onMenuClick}
                className="bg-[#FFD56A] text-[#053E2E] px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 shadow active:scale-95 transition-transform"
            >
                ☰ <span>Menu</span>
            </button>

            {/* Nama GOR Atas */}
            <div className="flex items-center gap-2">
                <span className="text-[#FFD56A] font-bold text-sm tracking-wider">GOR GARUDA 99</span>
            </div>

            {/* Mini Avatar */}
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm">
                👤
            </div>
        </header>
    );
}