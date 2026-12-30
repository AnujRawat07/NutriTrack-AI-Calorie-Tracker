
const API_URL = "http://localhost:5000/api/meals";

async function loadDashboard() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Unable to load meals");
        }

        const today = new Date().toLocaleDateString();

        const todayMeals = result.data.filter(
            meal => meal.date === today
        );

        const calories = todayMeals.reduce(
            (sum, meal) => sum + Number(meal.calories), 0
        );

        const protein = todayMeals.reduce(
            (sum, meal) => sum + Number(meal.protein), 0
        );

        const carbs = todayMeals.reduce(
            (sum, meal) => sum + Number(meal.carbs), 0
        );

        const fat = todayMeals.reduce(
            (sum, meal) => sum + Number(meal.fat), 0
        );

        document.getElementById("totalCalories").textContent =
            calories.toFixed(1);

        document.getElementById("totalProtein").textContent =
            protein.toFixed(1);

        document.getElementById("totalCarbs").textContent =
            carbs.toFixed(1);

        document.getElementById("totalFat").textContent =
            fat.toFixed(1);

        const targetCalories = 2000;
        const remaining = targetCalories - calories;

        document.getElementById("remainingCalories").textContent =
            remaining >= 0
                ? `${remaining.toFixed(1)} kcal remaining`
                : `${Math.abs(remaining).toFixed(1)} kcal over target`;

        const progress = Math.min(
            (calories / targetCalories) * 100, 100
        );

        document.getElementById("calorieProgress").style.width =
            `${progress}%`;

    } catch (error) {
        console.error("Dashboard Error:", error);
    }
}

loadDashboard();
