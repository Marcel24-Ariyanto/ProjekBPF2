import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="min-h-screen w-screen bg-[#DAEBD4] flex flex-col items-center justify-center px-4 text-center">
            <h1 className="text-6xl font-black text-[#053E2E] mb-2">404</h1>
            <p className="text-xl font-bold text-gray-700 mb-6">Halaman Tidak Ditemukan</p>
            <Link 
                to="/" 
                className="bg-[#07694C] hover:bg-[#05563E] text-[#FFD56A] font-bold px-6 py-2.5 rounded-full text-sm tracking-wide shadow-md transition"
            >
                🏠 Kembali ke Beranda
            </Link>
        </div>
    );
}