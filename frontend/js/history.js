
const mealsContainer = document.getElementById("mealsContainer");

async function loadMeals() {
    try {
        const response = await fetch("http://localhost:5000/api/meals");
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message);
        }

        mealsContainer.innerHTML = "";

        if (result.data.length === 0) {
            mealsContainer.innerHTML = "<p>No meals added yet.</p>";
            return;
        }

     
result.data.forEach(meal => {
    const mealCard = document.createElement("div");
    mealCard.className = "meal-card";

    mealCard.innerHTML = `
        <h3>${meal.name}</h3>
        <p>Quantity: ${meal.quantity} g</p>
        <p>Calories: ${Number(meal.calories).toFixed(1)} kcal</p>
        <p>Protein: ${Number(meal.protein).toFixed(1)} g</p>
        <p>Carbs: ${Number(meal.carbs).toFixed(1)} g</p>
        <p>Fat: ${Number(meal.fat).toFixed(1)} g</p>
        <p>Date: ${meal.date}</p>
        <button class="delete-btn">Delete Meal</button>
    `;

    const deleteBtn = mealCard.querySelector(".delete-btn");

    deleteBtn.addEventListener("click", async () => {
        const confirmDelete = confirm("Delete this meal?");

        if (!confirmDelete) return;

        try {
            const deleteResponse = await fetch(
                `http://localhost:5000/api/meals/${meal.id}`,
                { method: "DELETE" }
            );

            const deleteResult = await deleteResponse.json();

            if (!deleteResponse.ok || !deleteResult.success) {
                throw new Error(deleteResult.message);
            }

            alert("Meal Deleted Successfully!");
            loadMeals();

        } catch (error) {
            console.error("Delete Error:", error);
            alert("Meal delete nahi hua!");
        }
    });

    mealsContainer.appendChild(mealCard);
});


    } catch (error) {
        console.error("History API Error:", error);
        mealsContainer.innerHTML = "<p>Unable to load meal history.</p>";
    }
}

loadMeals();
