import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/admin/StatCard';
import RevenueChart from '../../components/admin/RevenueChart';
import StatusChart from '../../components/admin/StatusChart';
import ReservationTable from '../../components/admin/ReservationTable';

export default function Dashboard() {
    const navigate = useNavigate();
    
    const [dashboardData, setDashboardData] = useState({
        stats: {
            total_reservasi_hari_ini: 0,
            total_jam_hari_ini: 0,
            total_uang_hari_ini: 0,
            pesanan_pending: 0
        },
        chart_revenue: [],      // Data penghasilan harian bulan ini
        chart_status: {         // Rasio status hari ini
            diterima: 0,
            ditolak: 0,
            diproses: 0,
            total: 0
        },
        table_reservasi: []     // Daftar reservasi hari ini
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch('http://127.0.0.1:8000/api/admin/dashboard-stats', {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                const result = await response.json();
                if (response.ok && result.success) {
                    setDashboardData(result.data);
                }
            } catch (error) {
                console.error("Gagal mengambil data dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(number);
    };

    const getFormattedDate = () => {
        return new Date().toLocaleDateString('id-ID', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
    };

    return (
        <>
            {/* Judul & Tanggal Dashboard */}
            <div className="mb-6">
                <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">Admin Dashboard</h1>
                <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">{getFormattedDate()}</p>
            </div>

            {/* GRID BLOK KARTU UTAMA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
                <StatCard 
                    title="Total Reservasi Hari Ini" 
                    value={loading ? "..." : `${dashboardData.stats.total_reservasi_hari_ini} Reservasi`} 
                    icon="📅" 
                    iconBg="bg-green-50 text-green-600"
                />
                <StatCard 
                    title="Total Jam Reservasi Hari Ini" 
                    value={loading ? "..." : `${dashboardData.stats.total_jam_hari_ini} Jam`} 
                    icon="🕒" 
                    iconBg="bg-blue-50 text-blue-600"
                />
                <StatCard 
                    title="Total Uang Masuk Hari Ini" 
                    value={loading ? "..." : formatRupiah(dashboardData.stats.total_uang_hari_ini)} 
                    icon="💵" 
                    iconBg="bg-emerald-50 text-emerald-600"
                />
                <StatCard 
                    title="Pesanan Pending" 
                    value={loading ? "..." : `${dashboardData.stats.pesanan_pending} Pesanan`} 
                    icon="🔔" 
                    iconBg="bg-amber-50 text-amber-500"
                />
            </div>

            {/* SEKSI GRAFIK & DIAGRAM DONUT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2">
                    <RevenueChart data={dashboardData.chart_revenue} loading={loading} />
                </div>
                <div>
                    <StatusChart data={dashboardData.chart_status} loading={loading} />
                </div>
            </div>

            {/* SEKSI DAFTAR TABEL */}
            
        </>
    );
}