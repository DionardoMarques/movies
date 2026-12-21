<?php

namespace App\Http\Controllers\API;

use App\Repositories\ProducerRepository;
use Illuminate\Http\JsonResponse;

class ProducerIntervalController
{
    public function __invoke(ProducerRepository $producers): JsonResponse
    {
        return response()->json($producers->winIntervals());
    }
}
