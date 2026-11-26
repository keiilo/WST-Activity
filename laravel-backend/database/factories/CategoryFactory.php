<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Real category names so the Activity 5 queries (Electronics, Books) return data
        return [
            'name' => $this->faker->unique()->randomElement(['Electronics', 'Books', 'Clothing', 'Toys', 'Food']),
            'description' => $this->faker->sentence(),
        ];
    }
}
