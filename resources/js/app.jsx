import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";

import "../css/app.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoadingScreen from "./components/common/LoadingScreen";

// 1. Tambahkan Lazy Import untuk Halaman NotFound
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
const AdminFormReservasiGanda = lazy(
    () => import("./pages/admin/FormReservasiGanda"),
);
const AdminFormUser = lazy(() => import("./pages/admin/FormUser"));
const AdminUser = lazy(() => import("./pages/admin/User"));
const AdminEditUser = lazy(() => import("./pages/admin/EditUser"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));

/* =================================================== */
/* 2. KOMPONEN PENGAMAN (PROTECTED ROUTE FOR ADMIN ONLY) */
/* =================================================== */
function ProtectedAdminRoute({ children }) {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
        // Jika belum login sama sekali, langsung tendang ke 404 (Not Found)
        return <Navigate to="/404" replace />;
    }

    try {
        const user = JSON.parse(storedUser);
        // JIKA BUKAN ADMIN, TAMPILKAN NOT FOUND
        if (user.role !== "admin") {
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
                {/* MAIN LAYOUT */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                </Route>

                {/* AUTH LAYOUT */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                </Route>

                {/* ADMIN PANEL LAYOUT (SEKARANG DIBUNGKUS PROTECTED ROUTE) */}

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
                        <Route
                            path="Ganda"
                            element={<AdminFormReservasiGanda />}
                        />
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
                    <Route path="lapangan" element={<AdminLapangan />} />
                </Route>

                {/* 3. FALLBACK CATCH-ALL ROUTE (Halaman 404) */}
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
