<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;

// REVISI: Beri pengecualian agar rute '/api/...' tidak ikut dicaplok oleh rute ini
Route::get('/{any}', function () {
    return view('welcome'); 
})->where('any', '^(?!api).*$'); // 👈 Kuncinya di sini! Artinya: tangkap semua KECUALI yang diawali 'api'

Route::post('/users', [UserController::class, 'store']);