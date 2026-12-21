<?php

use App\Http\Controllers\API\ProducerIntervalController;
use Illuminate\Support\Facades\Route;

Route::get('movies/maxMinWinIntervalForProducers', ProducerIntervalController::class);
