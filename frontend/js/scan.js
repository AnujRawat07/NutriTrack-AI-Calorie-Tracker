
const foodImage = document.getElementById("foodImage");
const imagePreview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("previewContainer");
const scanBtn = document.getElementById("scanBtn");
const scanMessage = document.getElementById("scanMessage");
const removeImageBtn = document.getElementById("removeImageBtn");
const scanResult = document.getElementById("scanResult");

let selectedImage = null;
let selectedFile = null;


// Image Upload
foodImage.addEventListener("change", function () {
    const file = foodImage.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Please select JPG, PNG or WEBP image!");
        foodImage.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5 MB!");
        foodImage.value = "";
        return;
    }

    if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
    }

    selectedFile = file;
    selectedImage = URL.createObjectURL(file);

    imagePreview.src = selectedImage;
    previewContainer.style.display = "block";

    scanBtn.disabled = false;
    scanMessage.textContent = "Image uploaded successfully!";

    scanResult.hidden = true;
});


// Remove Image
removeImageBtn.addEventListener("click", function () {
    if (selectedImage) {
        URL.revokeObjectURL(selectedImage);
    }

    selectedImage = null;
    selectedFile = null;

    foodImage.value = "";
    imagePreview.src = "";

    previewContainer.style.display = "none";
    scanBtn.disabled = true;

    scanMessage.textContent = "Image removed successfully!";
    scanResult.hidden = true;
});


// Convert Image to Base64
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.readAsDataURL(file);

        reader.onload = () => {
            resolve(reader.result.split(",")[1]);
        };

        reader.onerror = reject;
    });
}


// Analyze Food
scanBtn.addEventListener("click", async function () {

    if (!selectedFile) {
        alert("Please upload a food image first!");
        return;
    }

    try {
        scanBtn.disabled = true;
        scanMessage.textContent = "AI is analyzing your food...";

        const base64Image = await convertToBase64(selectedFile);

        const response = await fetch(
            "http://localhost:5000/api/ai/analyze-food",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    image: base64Image,
                    mimeType: selectedFile.type
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Analysis failed");
        }

        const food = result.data;

        document.getElementById("detectedFood").textContent =
            food.foodName;

        document.getElementById("scanCalories").textContent =
            food.calories + " kcal";

        document.getElementById("scanProtein").textContent =
            food.protein + " g";

        document.getElementById("scanCarbs").textContent =
            food.carbs + " g";

        document.getElementById("scanFat").textContent =
            food.fat + " g";

        scanResult.hidden = false;
        scanMessage.textContent = "Food analyzed successfully!";

    } catch (error) {
        console.error("Food Analysis Error:", error);

        scanMessage.textContent =
            "Food analysis failed: " + error.message;

    } finally {
        scanBtn.disabled = !selectedFile;
    }
});
