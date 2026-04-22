<script setup lang="ts">
definePageMeta({
    layout: 'default',
})

// useRoute gives access to the current URL params
const route = useRoute()

// Slug format: "chicken-tikka--12345" — we split on "--" to get the MealDB ID
const id = computed(() => {
    const parts = (route.params.slug as string).split('--')
    return parts[parts.length - 1]
})

// useFetch runs on the SERVER for SSR — pasting the URL directly still loads data
const { data, pending, error } = await useFetch<{ meals: any[] }>(
    () => `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id.value}`
)

const meal = computed(() => data.value?.meals?.[0] ?? null)

// MealDB stores ingredients as strIngredient1, strIngredient2... up to 20
const ingredients = computed(() => {
    if (!meal.value) return []
    const list = []
    for (let i = 1; i <= 20; i++) {
        const name = meal.value[`strIngredient${i}`]
        const measure = meal.value[`strMeasure${i}`]
        if (name?.trim()) list.push({ name, measure: measure?.trim() || '' })
    }
    return list
})

// Split instructions into steps, ignore blank/short lines
const steps = computed(() => {
    return (meal.value?.strInstructions || '')
        .split(/\r?\n/)
        .filter((s: string) => s.trim().length > 10)
        .slice(0, 8)
})

// useHead sets a unique title per recipe — great for SEO
useHead({
    title: computed(() =>
        meal.value ? `${meal.value.strMeal} | Recipe Book` : 'Recipe'
    ),
    meta: [
        {
            name: 'description',
            content: computed(() =>
                meal.value
                    ? `How to make ${meal.value.strMeal} — ingredients and step-by-step instructions.`
                    : ''
            ),
        },
    ],
})
</script>

<template>
    <div>
        <!-- NuxtLink for client-side back navigation -->
        <NuxtLink to="/" class="back">← back to recipes</NuxtLink>

        <div v-if="pending" class="status">Loading recipe...</div>
        <div v-else-if="error || !meal" class="error">Recipe not found.</div>

        <div v-else class="detail">
            <img :src="meal.strMealThumb" :alt="meal.strMeal" class="hero-img" />

            <h1 class="title">{{ meal.strMeal }}</h1>

            <div class="meta">
                <span class="pill">{{ meal.strCategory }}</span>
                <span class="pill">{{ meal.strArea }} cuisine</span>
                <template v-if="meal.strTags">
                    <span v-for="tag in meal.strTags.split(',').slice(0, 2)" :key="tag" class="pill">
                        {{ tag.trim() }}
                    </span>
                </template>
            </div>

            <h2 class="section-title">Ingredients</h2>
            <!-- v-for over computed ingredients array -->
            <div class="ingredients">
                <div v-for="ing in ingredients" :key="ing.name" class="ing-item">
                    <span class="ing-name">{{ ing.name }}</span>
                    <span class="ing-measure">{{ ing.measure }}</span>
                </div>
            </div>

            <h2 class="section-title">Instructions</h2>
            <div class="steps">
                <div v-for="(step, i) in steps" :key="i" class="step">
                    <div class="step-num">{{ i + 1 }}</div>
                    <p class="step-text">{{ step.trim() }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.back {
    display: inline-block;
    font-size: 13px;
    color: #6b7280;
    text-decoration: none;
    margin-bottom: 1.25rem;
    padding: 5px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
}

.back:hover {
    background: #f3f4f6;
}

.hero-img {
    width: 100%;
    height: 260px;
    object-fit: cover;
    border-radius: 12px;
    display: block;
    margin-bottom: 1.25rem;
}

.title {
    font-size: 26px;
    font-weight: 600;
    margin-bottom: 10px;
}

.meta {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 1.5rem;
}

.pill {
    font-size: 12px;
    padding: 3px 10px;
    border-radius: 20px;
    background: #f3f4f6;
    color: #374151;
    border: 1px solid #e5e7eb;
}

.section-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 10px;
    margin-top: 0.25rem;
}

.ingredients {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 8px;
    margin-bottom: 1.75rem;
}

.ing-item {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 8px 10px;
}

.ing-name {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: #111827;
}

.ing-measure {
    font-size: 12px;
    color: #6b7280;
}

.steps {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.step {
    display: flex;
    gap: 12px;
    align-items: flex-start;
}

.step-num {
    min-width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #ede9fe;
    color: #5b21b6;
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;
}

.step-text {
    font-size: 14px;
    color: #374151;
    line-height: 1.6;
    margin: 0;
}

.status {
    font-size: 14px;
    color: #6b7280;
    padding: 2rem 0;
}

.error {
    font-size: 14px;
    color: #b91c1c;
    background: #fef2f2;
    border: 1px solid #fca5a5;
    border-radius: 8px;
    padding: 10px 14px;
}
</style>