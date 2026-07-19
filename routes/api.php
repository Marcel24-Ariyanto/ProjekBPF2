<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ReservasiController;
use App\Http\Controllers\LapanganController;
// 1. Rute Publik (Bisa diakses tanpa/dengan token untuk referensi dropdown)
Route::post('/login', [UserController::class, 'login'])->name('login');
Route::get('/users-list', [UserController::class, 'listAllUsers']);

// Ambil data lapangan langsung tanpa ribet buat method baru di controller
Route::get('/lapangan-list', function() {
    return response()->json([
        'success' => true,
        'data' => \App\Models\Lapangan::all()
    ]);
});
Route::get('/jadwal-hari-ini', [ReservasiController::class, 'getAllJadwalHariIni']);
// 2. Rute Proteksi (Wajib membawa Token)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/admin/dashboard-stats', [ReservasiController::class, 'getDashboardStats']);
    Route::get('/admin/financial-report', [ReservasiController::class, 'getFinancialReport']);
    // CRUD User
    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::get('/user/profil', [UserController::class, 'showProfil']);
    Route::put('/user/update', [UserController::class, 'updateProfil']);
    Route::apiResource('lapangan', LapanganController::class);
    // CRUD Reservasi
    Route::get('/reservasi', [ReservasiController::class, 'index']);
    Route::post('/reservasi', [ReservasiController::class, 'store']);
    Route::post('/reservasiPelanggan', [ReservasiController::class, 'storePelanggan']);
    Route::post('/reservasiGandaPelanggan', [ReservasiController::class, 'storeMultiPelanggan']);
    Route::get('/ShowReservasiPrivateToDay', [ReservasiController::class, 'ShowPrivateToDay']);
    Route::post('/reservasi-multi', [ReservasiController::class, 'storeMulti']);
    Route::put('/reservasi/{id}', [ReservasiController::class, 'update']);
    Route::get('/reservasi/{id}', [ReservasiController::class, 'show']);
   Route::get('/customer/dashboard-stats', [ReservasiController::class, 'getCustomerDashboardStats']);
});