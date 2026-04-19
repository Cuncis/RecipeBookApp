import { useState } from "nuxt/app";
import { computed } from "vue";

export interface Recipe {
    id: number;
    name: string;
    slug: string;
    category: string;
    thumb: string;
}

export interface RecipeDetail {
    idMeal: string,
    strMeal: string,
    strCategory: string,
    strArea: string,
    strInstructions: string,
    strMealThumb: string,
    strTags: string,
    [key: string]: string
}

function slugify(name: string): string {
    return name.toLowerCase().replace(/\s+/g, '-');
}

export function useRecipes() {
    const allRecipes = useState<Recipe[]>('allRecipes', () => []);
    const activeCategory = useState<string>('activeCategory', () => 'All');
    const searchQuery = useState<string>('searchQuery', () => '');
    const loading = useState<boolean>('loading', () => false);
    const error = useState<string | null>('error', () => null);

    const filteredRecipes = computed(() => {
        return allRecipes.value.filter(recipe => {
            const matchesCategory = activeCategory.value === 'All' || recipe.category === activeCategory.value;
            const matchesSearch = recipe.name.toLowerCase().includes(searchQuery.value.toLowerCase());
            return matchesCategory && matchesSearch;
        })
    })

    async function loadAllRecipes() {
        if (allRecipes.value.length > 0) return; // Avoid reloading if already loaded
        loading.value = true;
        error.value = null;

        try {
            const response = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=');
            const data = await response.json();
            allRecipes.value = data.meals.map((meal: any) => ({
                id: meal.idMeal,
                name: meal.strMeal,
                slug: slugify(meal.strMeal),
                category: meal.strCategory,
                thumb: meal.strMealThumb
            }));
        } catch (err) {
            error.value = 'Failed to load recipes. Please try again later.';
        } finally {
            loading.value = false;
        }
    }

    function setCategory(category: string) {
        activeCategory.value = category;
    }

    function setSearchQuery(query: string) {
        searchQuery.value = query;
    }

    return {
        allRecipes,
        activeCategory,
        searchQuery,
        loading,
        error,
        filteredRecipes,
        loadAllRecipes,
        setCategory,
        setSearchQuery
    }
}


