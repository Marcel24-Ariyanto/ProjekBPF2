import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";

import "../css/app.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoadingScreen from "./components/common/LoadingScreen";

const NotFound = lazy(() => import("./pages/NotFound"));
const MainLayout = lazy(() => import("./layouts/MainLayout"));
const AuthLayout = lazy(() => import("./layouts/AuthLayout"));
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));

const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminReservasi = lazy(() => import("./pages/admin/Reservasi"));
const AdminLaporanKeuangan = lazy(() => import("./pages/admin/LaporanKeuangan"));
const AdminLapangan = lazy(() => import("./pages/admin/Lapangan"));
const AdminFormLapangan = lazy(() => import("./pages/admin/FormLapangan"));
const AdminEditLapangan = lazy(() => import("./pages/admin/EditLapangan"));
const AdminFormReservasi = lazy(() => import("./pages/admin/FormReservasi"));
const AdminEditReservasi = lazy(() => import("./pages/admin/EditReservasi"));
const AdminFormReservasiGanda = lazy(() => import("./pages/admin/FormReservasiGanda"));
const AdminShowProfil = lazy(() => import("./pages/admin/Profil"));
const AdminFormUser = lazy(() => import("./pages/admin/FormUser"));
const AdminUser = lazy(() => import("./pages/admin/User"));
const AdminEditUser = lazy(() => import("./pages/admin/EditUser"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const PelangganCreateReservasi = lazy(() => import("./pages/pelanggan/reservasi/Create"));
const PelangganCreateReservasiGanda = lazy(() => import("./pages/pelanggan/reservasi/CreateGanda"));
const PelangganRiwayatReservasi = lazy(() => import("./pages/pelanggan/reservasi/ShowPrivateToDay"));
const PelangganRiwayatReservasiSemua = lazy(() => import("./pages/pelanggan/reservasi/ShowPrivateAll"));
const PelangganLayout = lazy(() => import("./layouts/PelangganLayout"));
const PelangganDashboard = lazy(() => import("./pages/pelanggan/Dashboard"));
const PelangganLihatProfil = lazy(() => import("./pages/pelanggan/Profil"));
const PelangganCreateReservasiId = lazy(() => import("./pages/pelanggan/reservasi/FormReservasiLangsung"));


function ProtectedAdminRoute({ children }) {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
        return <Navigate to="/404" replace />;
    }

    try {
        const user = JSON.parse(storedUser);
        if (user.role !== "admin") {
            return <Navigate to="/404" replace />;
        }
    } catch (e) {
        return <Navigate to="/404" replace />;
    }

    return children;
}

function ProtectedPelangganRoute({ children }) {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
        return <Navigate to="/404" replace />;
    }

    try {
        const user = JSON.parse(storedUser);
        if (user.role !== "pelanggan") {
            return <Navigate to="/404" replace />;
        }
    } catch (e) {
        return <Navigate to="/404" replace />;
    }

    return children;
}

function App() {
    return (
        <Suspense fallback={<LoadingScreen />}>
            <Routes>
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                </Route>

                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                </Route>

                <Route 
                    path="/pelanggan"
                    element={
                        <ProtectedPelangganRoute>
                            <PelangganLayout />
                        </ProtectedPelangganRoute>
                    }
                >
                    <Route
                        index
                        element={<Navigate to="/pelanggan/dashboard" replace />}
                    />
                    <Route path="dashboard" element={<PelangganDashboard />} />

                    <Route path="reservasi-tunggal">
                        <Route path="tambah" index element={<PelangganCreateReservasi />} />
                    </Route>
                    <Route path="reservasi-ganda">
                        <Route path="tambah" index element={<PelangganCreateReservasiGanda />} />
                    </Route>
                    <Route path="riwayat-reservasi">
                        <Route index element={<PelangganRiwayatReservasi />} />
                    </Route>
                    <Route path="semua-riwayat-reservasi">
                        <Route index element={<PelangganRiwayatReservasiSemua />} />
                    </Route>
                    <Route path="profil">
                        <Route index element={<PelangganLihatProfil />} />
                    </Route>
                   
                    <Route path="reservasi-langsung">
                        <Route path="tambah" index element={<PelangganCreateReservasiId />} />
                    </Route>
                </Route>

                <Route
                    path="/admin"
                    element={
                        <ProtectedAdminRoute>
                            <AdminLayout />
                        </ProtectedAdminRoute>
                    }
                >
                    <Route
                        index
                        element={<Navigate to="/admin/dashboard" replace />}
                    />
                    <Route path="dashboard" element={<AdminDashboard />} />

                    <Route path="reservasi">
                        <Route index element={<AdminReservasi />} />
                        <Route path="tambah" element={<AdminFormReservasi />} />
                        <Route path="edit/:id" element={<AdminEditReservasi />}/>
                        <Route path="Ganda" element={<AdminFormReservasiGanda />} />
                    </Route>
                    
                    <Route path="lapangan">
                        <Route index element={<AdminLapangan />} />
                        <Route path="tambah" element={<AdminFormLapangan />} />
                        <Route path="edit/:id" element={<AdminEditLapangan />} />
                    </Route>
                    
                    <Route path="pengguna">
                        <Route index element={<AdminUser />} />
                        <Route path="tambah" element={<AdminFormUser />} />
                        <Route path="edit/:id" element={<AdminEditUser />} />
                    </Route>
                    <Route path="laporan" element={<AdminLaporanKeuangan />} />
                    <Route path="profil" element={<AdminShowProfil />} />
                    <Route path="lapangan" element={<AdminLapangan />} />
                </Route>


                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
        </Suspense>
    );
}

ReactDOM.createRoot(document.getElementById("app")).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>,
);