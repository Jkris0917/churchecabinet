<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Ensure MySQL bin directory is in PATH for backup operations
        // This is needed for mysqldump to be accessible from PHP/Artisan processes
        $mysqlBinPath = 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin';
        $currentPath = getenv('PATH') ?: '';
        if (strpos($currentPath, $mysqlBinPath) === false) {
            putenv('PATH=' . $mysqlBinPath . ';' . $currentPath);
        }
    }
}
