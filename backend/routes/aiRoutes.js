
const express = require("express");
const router = express.Router();
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

router.post("/analyze-food", async (req, res) => {
    try {
        const { image, mimeType } = req.body;

        if (!image || !mimeType) {
            return res.status(400).json({
                success: false,
                message: "Food image is required"
            });
        }

        const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
            contents: [
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: image
                    }
                },
                {
                    text: `Identify the food in this image.
                    Return only valid JSON in this format:
                    {
                        "foodName": "Food name",
                        "estimatedQuantity": 150,
                        "calories": 200,
                        "protein": 5,
                        "carbs": 30,
                        "fat": 4
                    }
                    Estimate nutrition for the visible serving.
                    If uncertain, provide your best estimate.`
                }
            ]
        });

        const text = response.text.trim()
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/, "");

        const nutrition = JSON.parse(text);

        res.json({
            success: true,
            data: nutrition
        });

    } catch (error) {
        console.error("AI Analysis Error:", error);

        res.status(500).json({
            success: false,
            message: "Food analysis failed"
        });
    }
});

module.exports = router;
