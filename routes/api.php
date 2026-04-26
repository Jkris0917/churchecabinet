<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\StatusController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/members/check-duplicate', [MemberController::class, 'checkDuplicate']);
    Route::apiResource('status', StatusController::class);
    Route::apiResource('category', CategoryController::class);
    Route::apiResource('member', MemberController::class);
});
