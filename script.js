
/* =========================================
   AWS VISION & SPEECH ASSISTANT
   Frontend JavaScript
   ========================================= */

// API Gateway endpoint
const API_BASE_URL =
    "https://jstxqwxyjf.execute-api.ap-south-1.amazonaws.com";

// HTML Elements
const imageInput = document.getElementById("imageInput");
const browseBtn = document.getElementById("browseBtn");
const dropArea = document.getElementById("dropArea");

const imagePreview = document.getElementById("imagePreview");
const previewImg = document.getElementById("previewImg");
const removeImage = document.getElementById("removeImage");
const analyzeBtn = document.getElementById("analyzeBtn");

const gallery = document.getElementById("gallery");
const recognitionResults = document.getElementById("recognitionResults");

const generateSpeech = document.getElementById("generateSpeech");
const speechText = document.getElementById("speechText");

const toast = document.getElementById("toast");

// Application State
let selectedImage = null;
let galleryImages = [];
let uploadedImageKey = null;


/* =========================================
   NOTIFICATION FUNCTION
   ========================================= */

function showToast(message) {
    toast.textContent = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}


/* =========================================
   OPEN IMAGE SELECTION WINDOW
   ========================================= */

browseBtn.addEventListener("click", () => {
    imageInput.click();
});


/* =========================================
   HANDLE SELECTED IMAGE
   ========================================= */

imageInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (file) {
        handleImage(file);
    }
});


/* =========================================
   PROCESS SELECTED IMAGE
   ========================================= */

function handleImage(file) {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showToast("Please select a JPG, PNG or WEBP image.");
        imageInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showToast("Image size must be below 5 MB.");
        imageInput.value = "";
        return;
    }

    if (previewImg.src.startsWith("blob:")) {
        URL.revokeObjectURL(previewImg.src);
    }

    selectedImage = file;
    uploadedImageKey = null;

    const imageURL = URL.createObjectURL(file);

    previewImg.src = imageURL;

    imagePreview.classList.remove("hidden");

    addToGallery(file);

    recognitionResults.classList.add("hidden");

    showToast("Image selected successfully!");
}


/* =========================================
   ADD IMAGE TO GALLERY
   ========================================= */

function addToGallery(file) {

    const imageURL = URL.createObjectURL(file);

    galleryImages.push(imageURL);

    gallery.innerHTML = "";

    galleryImages.forEach((url) => {

        const img = document.createElement("img");

        img.src = url;
        img.alt = "Selected image";

        gallery.appendChild(img);

    });

}


/* =========================================
   REMOVE SELECTED IMAGE
   ========================================= */

removeImage.addEventListener("click", () => {

    if (previewImg.src.startsWith("blob:")) {
        URL.revokeObjectURL(previewImg.src);
    }

    selectedImage = null;
    uploadedImageKey = null;

    previewImg.src = "";

    imageInput.value = "";

    imagePreview.classList.add("hidden");

    recognitionResults.classList.add("hidden");

    showToast("Selected image removed.");

});


/* =========================================
   DRAG AND DROP IMAGE
   ========================================= */

dropArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    dropArea.style.borderColor = "#60a5fa";

});


dropArea.addEventListener("dragleave", () => {

    dropArea.style.borderColor = "#40516d";

});


dropArea.addEventListener("drop", (event) => {

    event.preventDefault();

    dropArea.style.borderColor = "#40516d";

    const file = event.dataTransfer.files[0];

    if (file) {

        imageInput.value = "";

        handleImage(file);

    }

});


/* =========================================
   AMAZON REKOGNITION
   ANALYZE IMAGE FUNCTION
   ========================================= */

async function analyzeImage(fileKey) {

    showToast("Analyzing image with Amazon Rekognition...");

    const response = await fetch(
        `${API_BASE_URL}/analyze-image`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                file_key: fileKey
            })
        }
    );

    if (!response.ok) {

        const errorBody = await response.text();

        console.error("REKOGNITION API ERROR:", errorBody);

        throw new Error(
            `Image analysis failed: HTTP ${response.status}`
        );

    }

    const result = await response.json();

    console.log("Rekognition Results:", result);

    displayRecognitionResults(result);

    showToast("Image analysis completed successfully!");

}


/* =========================================
   DISPLAY REKOGNITION RESULTS
   ========================================= */

function displayRecognitionResults(result) {

    recognitionResults.innerHTML = "";

    recognitionResults.classList.remove("hidden");

    // Results heading
    const heading = document.createElement("h3");

    heading.textContent = "Amazon Rekognition Results";

    recognitionResults.appendChild(heading);


    // Face count
    const faceCount = document.createElement("p");

    faceCount.textContent = `Faces Detected: ${result.face_count}`;

    recognitionResults.appendChild(faceCount);


    // Labels heading
    const labelsHeading = document.createElement("h4");

    labelsHeading.textContent = "Detected Objects and Labels";

    recognitionResults.appendChild(labelsHeading);


    // Labels list
    if (result.labels && result.labels.length > 0) {

        const labelsList = document.createElement("div");

        labelsList.className = "recognition-labels";

        result.labels.forEach((label) => {

            const labelItem = document.createElement("div");

            labelItem.className = "recognition-label";

            const labelName = document.createElement("span");

            labelName.textContent = label.name;

            const confidence = document.createElement("span");

            confidence.textContent =
                `${label.confidence.toFixed(2)}% confidence`;

            labelItem.appendChild(labelName);

            labelItem.appendChild(confidence);

            labelsList.appendChild(labelItem);

        });

        recognitionResults.appendChild(labelsList);

    } else {

        const noLabels = document.createElement("p");

        noLabels.textContent = "No labels detected.";

        recognitionResults.appendChild(noLabels);

    }


    // Face details heading
    const facesHeading = document.createElement("h4");

    facesHeading.textContent = "Face Detection Details";

    recognitionResults.appendChild(facesHeading);


    // Individual face details
    if (result.faces && result.faces.length > 0) {

        result.faces.forEach((face, index) => {

            const faceCard = document.createElement("div");

            faceCard.className = "face-result";

            const faceTitle = document.createElement("strong");

            faceTitle.textContent = `Face ${index + 1}`;

            const faceConfidence = document.createElement("p");

            faceConfidence.textContent =
                `Detection confidence: ${face.confidence.toFixed(2)}%`;

            faceCard.appendChild(faceTitle);

            faceCard.appendChild(faceConfidence);

            recognitionResults.appendChild(faceCard);

        });

    } else {

        const noFaces = document.createElement("p");

        noFaces.textContent = "No faces detected.";

        recognitionResults.appendChild(noFaces);

    }

}


/* =========================================
   UPLOAD IMAGE TO AMAZON S3
   ========================================= */

analyzeBtn.addEventListener("click", async () => {

    if (!selectedImage) {

        showToast("Please select an image first.");

        return;

    }

    try {

        analyzeBtn.disabled = true;

        // STEP 1: Request presigned upload URL

        showToast("Requesting secure upload URL...");

        const response = await fetch(
            `${API_BASE_URL}/upload-url`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    file_name: selectedImage.name,
                    content_type: selectedImage.type
                })
            }
        );


        if (!response.ok) {

            const apiError = await response.text();

            console.error("API ERROR RESPONSE:", apiError);

            throw new Error(
                `Upload URL request failed: HTTP ${response.status}`
            );

        }


        // STEP 2: Parse API response

        const data = await response.json();

        if (!data.upload_url || !data.file_key) {

            throw new Error(
                "Invalid response received from API Gateway."
            );

        }


        // STEP 3: Upload image to S3

        showToast("Uploading image to Amazon S3...");

        const uploadResponse = await fetch(
            data.upload_url,
            {
                method: "PUT",

                headers: {
                    "Content-Type": selectedImage.type
                },

                body: selectedImage
            }
        );


        if (!uploadResponse.ok) {

            const errorBody = await uploadResponse.text();

            console.error("S3 UPLOAD ERROR:", errorBody);

            throw new Error(
                `S3 upload failed: HTTP ${uploadResponse.status}`
            );

        }


        // STEP 4: Store uploaded S3 object key

        uploadedImageKey = data.file_key;

        console.log("Image uploaded successfully!");

        console.log("S3 Object Key:", uploadedImageKey);


        // STEP 5: Analyze image using Rekognition

        await analyzeImage(uploadedImageKey);


    } catch (error) {

        console.error("Image Processing Error:", error);

        showToast(
            error.message || "Image processing failed."
        );

    } finally {

        analyzeBtn.disabled = false;

    }

});


/* =========================================
   AMAZON POLLY TEXT-TO-SPEECH
   ========================================= */

generateSpeech.addEventListener("click", () => {

    const text = speechText.value.trim();

    if (!text) {

        showToast("Please enter some text first.");

        return;

    }

    showToast(
        "Amazon Polly integration will be added in a later step."
    );

});


/* =========================================
   DEBUGGING INFORMATION
   ========================================= */

console.log("AWS Vision & Speech Assistant initialized.");
