
const express = require("express");
const multer = require("multer");

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed!"));
        }
    }
});

router.post("/", upload.single("foodImage"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a food image."
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is missing."
            });
        }

        const { GoogleGenAI } = await import("@google/genai");

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const imageBase64 = req.file.buffer.toString("base64");

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                {
                    inlineData: {
                        mimeType: req.file.mimetype,
                        data: imageBase64
                    }
                },
                `Analyze this food image.

                Estimate the food name and visible serving quantity.
                Estimate calories, protein, carbohydrates and fat
                for the entire visible serving.

                Return only valid JSON in this format:
                {
                    "foodName": "Food name",
                    "quantity": 150,
                    "calories": 200,
                    "protein": 5,
                    "carbs": 35,
                    "fat": 4
                }

                All nutrition values must be numeric.
                If the image does not contain identifiable food,
                return an error message in JSON.`
            ]
        });

        const text = response.text;

        const cleanedText = text
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        const nutrition = JSON.parse(cleanedText);

        res.json({
            success: true,
            data: nutrition
        });

    } catch (error) {
        console.error("Food Scan Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Food analysis failed."
        });
    }
});

module.exports = router;
