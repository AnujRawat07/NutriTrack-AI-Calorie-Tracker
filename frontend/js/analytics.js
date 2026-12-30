
const API_URL = "http://localhost:5000/api/meals";

async function loadAnalytics() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Unable to load meals");
        }

        const meals = result.data;

        // Date ko local format mein convert karna
        function getDateKey(date) {
            const d = new Date(date);

            if (isNaN(d.getTime())) return "";

            return d.getFullYear() + "-" +
                String(d.getMonth() + 1).padStart(2, "0") + "-" +
                String(d.getDate()).padStart(2, "0");
        }

        const today = getDateKey(new Date());

        // Today's meals
        const todayMeals = meals.filter(meal =>
            getDateKey(meal.date) === today
        );

        function getTotal(data, field) {
            return data.reduce(
                (sum, meal) => sum + Number(meal[field] || 0), 0
            );
        }

        // Today's nutrition
        document.getElementById("todayCalories").textContent =
            getTotal(todayMeals, "calories").toFixed(1) + " kcal";

        document.getElementById("todayProtein").textContent =
            getTotal(todayMeals, "protein").toFixed(1) + " g";

        document.getElementById("todayCarbs").textContent =
            getTotal(todayMeals, "carbs").toFixed(1) + " g";

        document.getElementById("todayFat").textContent =
            getTotal(todayMeals, "fat").toFixed(1) + " g";


        // Last 7 days report
        const weeklyChart = document.getElementById("weeklyChart");
        const weeklyNutrition = document.getElementById("weeklyNutrition");

        weeklyChart.innerHTML = "";
        weeklyNutrition.innerHTML = "";

        const lastSevenDays = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setHours(0, 0, 0, 0);
            date.setDate(date.getDate() - i);

            const key = getDateKey(date);

            const dayMeals = meals.filter(meal =>
                getDateKey(meal.date) === key
            );

            lastSevenDays.push({
                day: date.toLocaleDateString("en-US", {
                    weekday: "short"
                }),
                calories: getTotal(dayMeals, "calories"),
                protein: getTotal(dayMeals, "protein"),
                carbs: getTotal(dayMeals, "carbs"),
                fat: getTotal(dayMeals, "fat")
            });
        }

        // Weekly calorie bars
        const maxCalories = Math.max(
            ...lastSevenDays.map(day => day.calories),
            1
        );

        lastSevenDays.forEach(day => {
            const height = Math.max(
                (day.calories / maxCalories) * 100, 2
            );

            const bar = document.createElement("div");
            bar.className = "weekly-bar";

            bar.innerHTML = `
                <div class="bar-value">
                    ${day.calories.toFixed(0)}
                </div>
                <div class="bar-fill" style="height:${height}%"></div>
                <p>${day.day}</p>
            `;

            weeklyChart.appendChild(bar);
        });

        // Weekly nutrition totals
        const weeklyCalories = getTotal(lastSevenDays, "calories");
        const weeklyProtein = getTotal(lastSevenDays, "protein");
        const weeklyCarbs = getTotal(lastSevenDays, "carbs");
        const weeklyFat = getTotal(lastSevenDays, "fat");

        weeklyNutrition.innerHTML = `
            <p>Total Calories: ${weeklyCalories.toFixed(1)} kcal</p>
            <p>Total Protein: ${weeklyProtein.toFixed(1)} g</p>
            <p>Total Carbs: ${weeklyCarbs.toFixed(1)} g</p>
            <p>Total Fat: ${weeklyFat.toFixed(1)} g</p>
        `;

    } catch (error) {
        console.error("Analytics Error:", error);

        document.getElementById("weeklyChart").textContent =
            "Unable to load analytics.";
    }
}

loadAnalytics();
