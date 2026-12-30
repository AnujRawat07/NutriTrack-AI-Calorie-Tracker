
let currentMeal = null;
let foodDatabase = [];


// Get Food Data from Backend API
async function loadFoods() {

    try {

        const response = await fetch("http://localhost:5000/api/foods");

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Unable to load foods");
        }

        foodDatabase = result.data;

        console.log("Food Database Loaded:", foodDatabase);

    } catch (error) {

        console.error("API Error:", error);
        alert("Food database load nahi hua. Backend server check karo.");

    }

}

// Calculate Nutrition
const calculateBtn = document.getElementById("calculateBtn");

calculateBtn.addEventListener("click", function () {

    const foodName = document.getElementById("foodName").value
        .trim().toLowerCase();

    const quantity = Number(document.getElementById("quantity").value);

    if (!foodName || !quantity || quantity <= 0) {
        alert("Please enter valid food name and quantity.");
        return;
    }

    
    // Search food in API data
    const food = foodDatabase.find(
        item => item.name.toLowerCase() === foodName
    );

    if (!food) {
        alert("Food not found!");
        return;
    }

    const multiplier = quantity / 100;

    const calories = food.calories * multiplier;
    const protein = food.protein * multiplier;
    const carbs = food.carbs * multiplier;
    const fat = food.fat * multiplier;

    document.getElementById("calories").textContent =
        `Calories: ${calories.toFixed(1)} kcal`;

    document.getElementById("protein").textContent =
        `Protein: ${protein.toFixed(1)} g`;

    document.getElementById("carbs").textContent =
        `Carbs: ${carbs.toFixed(1)} g`;

    document.getElementById("fat").textContent =
        `Fat: ${fat.toFixed(1)} g`;

    document.getElementById("result").style.display = "block";

    currentMeal = {
        name: food.name,
        quantity,
        calories,
        protein,
        carbs,
        fat,
        date: new Date().toLocaleDateString()
    };

    document.getElementById("saveMealBtn").style.display = "inline-block";

});


// Save Meal
const saveMealBtn = document.getElementById("saveMealBtn");

saveMealBtn.addEventListener("click", async function () {
    if (!currentMeal) {
        alert("Please calculate nutrition first!");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/meals", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(currentMeal)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message);
        }

        alert("Meal Saved Successfully!");

        currentMeal = null;
        saveMealBtn.style.display = "none";

    } catch (error) {
        console.error("Save Error:", error);
        alert("Meal save nahi hua. Backend check karo.");
    }
});


// Load API data when page opens
loadFoods();
