<script setup lang="ts">
import { useHead } from 'nuxt/app';
import { useRecipes } from '../composables/useRecipes';

useHead({
    title: 'Home',
    meta: [
        {
            name: 'description',
            content: 'Welcome to our website! Explore our services and offerings.',
        },
    ],
});

const { filteredRecipes, loading, error, loadAllRecipes } = useRecipes();

await loadAllRecipes();
</script>

<template>
    <div>
        <SearchBar />
        <p v-if="loading">Loading...</p>
        <p v-else-if="error">{{ error }}</p>
        <p v-else class="count">
            {{ filteredRecipes.length }} {{ filteredRecipes.length === 1 ? 'recipe' : 'recipes' }} found.
        </p>

        <div v-if="!loading && !error" class="grid">
            <RecipeCard v-for="recipe in filteredRecipes" :key="recipe.id" :recipe="recipe" />
        </div>

        <p v-if="!loading && !error && filteredRecipes.length === 0" class="no-results">
            No recipes found. Try adjusting your search criteria.
        </p>
    </div>
</template>


<style scoped>
.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 14px;
}

.status,
.count,
.empty {
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 1rem;
}

.error {
    font-size: 14px;
    color: #b91c1c;
    background: #fef2f2;
    border: 1px solid #fca5a5;
    border-radius: 8px;
    padding: 10px 14px;
    margin-bottom: 1rem;
}
</style>