<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AcademicProgramSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $programs = [
            [
                'name' => 'Bachelor of Science in Information Technology',
                'abbreviation' => 'BSIT',
                'status' => 'active',
            ],
            [
                'name' => 'Bachelor of Science in Computer Science',
                'abbreviation' => 'BSCS',
                'status' => 'active',
            ],
            [
                'name' => 'Bachelor of Science in Accountancy',
                'abbreviation' => 'BSA',
                'status' => 'active',
            ],
            [
                'name' => 'Bachelor of Science in Business Administration',
                'abbreviation' => 'BSBA',
                'status' => 'active',
            ],
            [
                'name' => 'Bachelor of Science in Hospitality Management',
                'abbreviation' => 'BSHM',
                'status' => 'active',
            ],
        ];

        foreach ($programs as $program) {
            DB::table('app_settings_academic_program')->updateOrInsert(
                ['name' => $program['name']], // Unique identifier to prevent duplicates if run twice
                [
                    'abbreviation' => $program['abbreviation'],
                    'status' => strtolower($program['status']),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
