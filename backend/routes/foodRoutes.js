
const express = require("express");
const router = express.Router();

const foods = require("../data/foods.json");

// Get all foods
router.get("/", (req, res) => {

    res.json({
        success: true,
        count: foods.length,
        data: foods
    });

});

// Get food by ID
router.get("/:id", (req, res) => {

    const food = foods.find(
        item => item.id === Number(req.params.id)
    );

    if (!food) {
        return res.status(404).json({
            success: false,
            message: "Food not found"
        });
    }

    res.json({
        success: true,
        data: food
    });

});

module.exports = router;
