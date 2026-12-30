
const express = require("express");
const router = express.Router();
const fs = require("fs").promises;
const path = require("path");

const mealsFile = path.join(__dirname, "../data/meals.json");


// Get all saved meals
router.get("/", async (req, res) => {
    try {
        const meals = JSON.parse(
            await fs.readFile(mealsFile, "utf8")
        );

        res.json({
            success: true,
            count: meals.length,
            data: meals
        });

    } catch (error) {
        console.error("GET MEALS ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Save a new meal
router.post("/", async (req, res) => {
    try {
        const { name, quantity, calories, protein, carbs, fat, date } = req.body;

        if (!name || !quantity || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal data"
            });
        }

        const meals = JSON.parse(
            await fs.readFile(mealsFile, "utf8")
        );

        const newMeal = {
            id: Date.now().toString(),
            name,
            quantity,
            calories,
            protein,
            carbs,
            fat,
            date
        };

        meals.push(newMeal);

        await fs.writeFile(
            mealsFile,
            JSON.stringify(meals, null, 2)
        );

        res.status(201).json({
            success: true,
            message: "Meal saved successfully!",
            data: newMeal
        });

    } catch (error) {
        console.error("MEAL SAVE ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete a meal
router.delete("/:id", async (req, res) => {
    try {
        const meals = JSON.parse(
            await fs.readFile(mealsFile, "utf8")
        );

        const updatedMeals = meals.filter(
            meal => meal.id !== req.params.id
        );

        if (updatedMeals.length === meals.length) {
            return res.status(404).json({
                success: false,
                message: "Meal not found"
            });
        }

        await fs.writeFile(
            mealsFile,
            JSON.stringify(updatedMeals, null, 2)
        );

        res.json({
            success: true,
            message: "Meal deleted successfully!"
        });

    } catch (error) {
        console.error("DELETE MEAL ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
