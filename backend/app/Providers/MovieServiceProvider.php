<?php

namespace App\Providers;

use App\Services\MovieImporter;
use Illuminate\Support\ServiceProvider;
use PDO;

class MovieServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PDO::class, fn () => new PDO('sqlite::memory:'));
    }

    public function boot(MovieImporter $importer): void
    {
        $importer->import(env('MOVIES_CSV', base_path('data/Movielist.csv')));
    }
}
