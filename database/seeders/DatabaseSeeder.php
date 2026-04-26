<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Create roles
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $userRole  = Role::firstOrCreate(['name' => 'user']);

        // Create admin user
        $admin = User::factory()->create([
            'first_name' => 'Super',
            'last_name'  => 'Admin',
            'username'   => 'superadmin',
            'email'      => 'admin@example.com',
            'password'   => Hash::make('password'),
        ]);
        $admin->assignRole('admin');

        // Create regular user
        $user = User::factory()->create([
            'first_name' => 'Test',
            'last_name'  => 'User',
            'username'   => 'testuser',
            'email'      => 'user@example.com',
            'password'   => Hash::make('password'),
        ]);
        $user->assignRole('user');
    }
}
