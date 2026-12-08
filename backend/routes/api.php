<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PolicyController;
use App\Http\Controllers\Api\ClaimController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AdminMailSettingsController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class,'login'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout',[AuthController::class,'logout']);
    Route::get('/auth/me',[AuthController::class,'me']);
    Route::get('/dashboard/stats',[DashboardController::class,'stats']);

    Route::get('/policies',[PolicyController::class,'index']);
    Route::middleware('role:admin')->group(function(){
        Route::post('/policies',[PolicyController::class,'store']);
        Route::put('/policies/{policy}',[PolicyController::class,'update']);
        Route::delete('/policies/{policy}',[PolicyController::class,'destroy']);
        Route::get('/users',[UserController::class,'index']);
        Route::post('/users',[UserController::class,'store']);
        Route::put('/users/{user}',[UserController::class,'update']);
        Route::delete('/users/{user}',[UserController::class,'destroy']);
        Route::get('/admin/settings/mail',[AdminMailSettingsController::class,'show']);
        Route::put('/admin/settings/mail',[AdminMailSettingsController::class,'update']);
        Route::post('/admin/settings/mail/test',[AdminMailSettingsController::class,'test'])->middleware('throttle:3,1');
    });

    Route::get('/claims',[ClaimController::class,'index']);
    Route::post('/claims',[ClaimController::class,'store'])->middleware('role:customer,admin');
    Route::get('/claims/{claim}',[ClaimController::class,'show']);
    Route::patch('/claims/{claim}/status',[ClaimController::class,'updateStatus'])->middleware('role:officer,admin');
    Route::get('/claims/{claim}/documents',[DocumentController::class,'index']);
    Route::post('/claims/{claim}/documents',[DocumentController::class,'store']);
    Route::get('/documents/{document}/download',[DocumentController::class,'download']);
});
