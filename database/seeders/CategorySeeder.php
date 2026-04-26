<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \App\Models\Category::create(['name' => 'Weddings']);
        \App\Models\Category::create(['name' => 'Funerals']);
        \App\Models\Category::create(['name' => 'Baptisms']);
        \App\Models\Category::create(['name' => 'Confirmations']);
        \App\Models\Category::create(['name' => 'Church Events']);
    }
}
