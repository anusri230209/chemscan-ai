/* =========================================================
   CHEMSCAN AI
   COMPLETE FRONTEND JAVASCRIPT
   Connected to Flask Backend
   ========================================================= */


/* =========================================================
   BACKEND URL
   ========================================================= */

const API_URL = "http://127.0.0.1:5000";


/* =========================================================
   GET HTML ELEMENTS
   ========================================================= */

const productImage =
    document.getElementById("productImage");

const uploadBox =
    document.getElementById("uploadBox");

const previewContainer =
    document.getElementById("previewContainer");

const imagePreview =
    document.getElementById("imagePreview");

const analyzeButton =
    document.getElementById("analyzeButton");

const loadingSection =
    document.getElementById("loadingSection");

const resultsSection =
    document.getElementById("resultsSection");

const questionInput =
    document.getElementById("questionInput");

const askButton =
    document.getElementById("askButton");

const chatMessages =
    document.getElementById("chatMessages");


/* =========================================================
   STORE CURRENT PRODUCT DATA
   ========================================================= */

let currentProductData = null;


/* =========================================================
   IMAGE UPLOAD
   ========================================================= */

productImage.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) {
        return;
    }


    /* Check image */

    if (!file.type.startsWith("image/")) {

        alert("Please upload a valid image.");

        return;
    }


    /* Check file size */

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {

        alert("Image size must be less than 10 MB.");

        return;
    }


    /* Create image preview */

    const imageURL =
        URL.createObjectURL(file);

    imagePreview.src = imageURL;


    /* Hide upload box */

    uploadBox.style.display = "none";


    /* Show preview */

    previewContainer.style.display = "flex";

});


/* =========================================================
   DRAG AND DROP
   ========================================================= */

uploadBox.addEventListener(
    "dragover",
    function (event) {

        event.preventDefault();

        uploadBox.style.borderColor =
            "#42a5ff";

    }
);


uploadBox.addEventListener(
    "dragleave",
    function () {

        uploadBox.style.borderColor =
            "#203a54";

    }
);


uploadBox.addEventListener(
    "drop",
    function (event) {

        event.preventDefault();

        uploadBox.style.borderColor =
            "#203a54";


        const file =
            event.dataTransfer.files[0];


        if (!file) {
            return;
        }


        if (!file.type.startsWith("image/")) {

            alert("Please drop an image file.");

            return;
        }


        /*
           Put dropped file into file input.
        */

        const dataTransfer =
            new DataTransfer();

        dataTransfer.items.add(file);

        productImage.files =
            dataTransfer.files;


        /*
           Trigger normal image upload.
        */

        productImage.dispatchEvent(
            new Event("change")
        );

    }
);


/* =========================================================
   ANALYZE PRODUCT
   ========================================================= */

analyzeButton.addEventListener(
    "click",
    analyzeProduct
);


async function analyzeProduct() {

    const file =
        productImage.files[0];


    /* Check image */

    if (!file) {

        alert(
            "Please upload a product image first."
        );

        return;
    }


    /* Hide previous results */

    resultsSection.style.display =
        "none";


    /* Show loading */

    loadingSection.style.display =
        "block";


    loadingSection.scrollIntoView({
        behavior: "smooth"
    });


    /*
       Create FormData.

       FormData allows us to send
       the image to Flask.
    */

    const formData =
        new FormData();


    formData.append(
        "image",
        file
    );


    try {

        /*
           Send image to Python backend.
        */

        const response =
            await fetch(
                `${API_URL}/analyze`,
                {
                    method: "POST",
                    body: formData
                }
            );


        /*
           Convert backend response
           into JavaScript object.
        */

        const data =
            await response.json();


        /*
           Check backend response.
        */

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Something went wrong."
            );

        }


        /*
           Store product information.
        */

        currentProductData = data;


        /*
           Display results.
        */

        displayResults(data);


    }

    catch (error) {

        console.error(
            "Backend Error:",
            error
        );


        alert(
            "Unable to connect to the backend.\n\n" +
            "Please make sure Flask is running:\n" +
            "python app.py"
        );

    }

    finally {

        loadingSection.style.display =
            "none";

    }

}


/* =========================================================
   DISPLAY PRODUCT RESULTS
   ========================================================= */

function displayResults(data) {


    /* ---------- PRODUCT NAME ---------- */

    const productName =
        document.getElementById(
            "productName"
        );


    productName.textContent =
        data.product_name ||
        "Unknown Product";


    /* ---------- RISK ---------- */

    const riskLevel =
        document.getElementById(
            "riskLevel"
        );


    riskLevel.textContent =
        data.risk ||
        "Unknown";


    /* ---------- INGREDIENTS ---------- */

    const ingredientList =
        document.getElementById(
            "ingredientList"
        );


    ingredientList.innerHTML = "";


    if (
        data.ingredients &&
        data.ingredients.length > 0
    ) {

        data.ingredients.forEach(
            function (ingredient) {

                const li =
                    document.createElement(
                        "li"
                    );

                li.textContent =
                    ingredient;

                ingredientList.appendChild(
                    li
                );

            }
        );

    }

    else {

        const li =
            document.createElement(
                "li"
            );

        li.textContent =
            "No ingredients detected.";

        ingredientList.appendChild(
            li
        );

    }


    /* ---------- BENEFITS ---------- */

    document.getElementById(
        "benefits"
    ).textContent =
        data.benefits ||
        "No information available.";


    /* ---------- EFFECTS ---------- */

    document.getElementById(
        "effects"
    ).textContent =
        data.effects ||
        "No information available.";


    /* ---------- HEALTH CONCERNS ---------- */

    document.getElementById(
        "healthConcerns"
    ).textContent =
        data.health_concerns ||
        "No information available.";


    /* ---------- CAUTION ---------- */

    document.getElementById(
        "caution"
    ).textContent =
        data.caution ||
        "No information available.";


    /* ---------- PRECAUTIONS ---------- */

    document.getElementById(
        "precautions"
    ).textContent =
        data.precautions ||
        "No information available.";


    /* ---------- SHOW RESULTS ---------- */

    resultsSection.style.display =
        "block";


    resultsSection.scrollIntoView({
        behavior: "smooth"
    });

}


/* =========================================================
   ASK QUESTION
   ========================================================= */

askButton.addEventListener(
    "click",
    askQuestion
);


/* =========================================================
   PRESS ENTER TO ASK
   ========================================================= */

questionInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            askQuestion();

        }

    }
);


/* =========================================================
   ASK QUESTION FUNCTION
   ========================================================= */

async function askQuestion() {

    const question =
        questionInput.value.trim();


    /* Check empty question */

    if (!question) {

        alert(
            "Please enter your question."
        );

        return;
    }


    /* Check whether product was analyzed */

    if (!currentProductData) {

        alert(
            "Please analyze a product first."
        );

        return;
    }


    /* Display user message */

    addUserMessage(
        question
    );


    /* Clear input */

    questionInput.value = "";


    /* Disable button */

    askButton.disabled = true;

    askButton.textContent =
        "Thinking...";


    try {

        /*
           Send question and product
           information to Flask backend.
        */

        const response =
            await fetch(
                `${API_URL}/ask`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        question:
                            question,

                        product:
                            currentProductData

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Unable to get answer."
            );

        }


        /*
           Display AI answer.
        */

        addAIMessage(
            data.answer ||
            "Sorry, I could not generate an answer."
        );


    }

    catch (error) {

        console.error(
            "Chat Error:",
            error
        );


        /*
           Temporary fallback.

           This will be replaced by
           the actual AI backend.
        */

        const answer =
            generateTemporaryAnswer(
                question
            );


        addAIMessage(
            answer
        );

    }

    finally {

        askButton.disabled =
            false;

        askButton.textContent =
            "Send";

    }

}


/* =========================================================
   ADD USER MESSAGE
   ========================================================= */

function addUserMessage(message) {

    const messageDiv =
        document.createElement(
            "div"
        );


    messageDiv.className =
        "user-message";


    const paragraph =
        document.createElement(
            "p"
        );


    paragraph.textContent =
        message;


    messageDiv.appendChild(
        paragraph
    );


    chatMessages.appendChild(
        messageDiv
    );


    scrollChatToBottom();

}


/* =========================================================
   ADD AI MESSAGE
   ========================================================= */

function addAIMessage(message) {

    const messageDiv =
        document.createElement(
            "div"
        );


    messageDiv.className =
        "ai-message";


    const heading =
        document.createElement(
            "strong"
        );


    heading.textContent =
        "🧪 ChemScan AI";


    const paragraph =
        document.createElement(
            "p"
        );


    paragraph.textContent =
        message;


    messageDiv.appendChild(
        heading
    );


    messageDiv.appendChild(
        paragraph
    );


    chatMessages.appendChild(
        messageDiv
    );


    scrollChatToBottom();

}


/* =========================================================
   SCROLL CHAT TO BOTTOM
   ========================================================= */

function scrollChatToBottom() {

    chatMessages.scrollTop =
        chatMessages.scrollHeight;

}


/* =========================================================
   TEMPORARY AI RESPONSE
   ========================================================= */

function generateTemporaryAnswer(question) {

    const text =
        question.toLowerCase();


    /* ---------- ENGLISH ---------- */

    if (
        text.includes("ingredient") ||
        text.includes("chemical")
    ) {

        return (
            "The analyzed product contains: " +
            "Sugar, Caffeine, Citric Acid " +
            "and Sodium Benzoate. " +
            "The final AI version will identify " +
            "ingredients directly from the product label."
        );

    }


    if (
        text.includes("benefit") ||
        text.includes("advantage")
    ) {

        return (
            "The benefits depend on the ingredients " +
            "and their quantity. The final system " +
            "will provide ingredient-specific information."
        );

    }


    if (
        text.includes("harm") ||
        text.includes("risk") ||
        text.includes("side effect")
    ) {

        return (
            "Possible effects depend on the ingredient, " +
            "amount, frequency of exposure and individual " +
            "factors. The system will provide evidence-based " +
            "information rather than diagnose diseases."
        );

    }


    /* ---------- TAMIL ---------- */

    if (
        question.includes("என்ன") ||
        question.includes("தீமை") ||
        question.includes("பயன்") ||
        question.includes("ரசாயன") ||
        question.includes("பொருள்") ||
        question.includes("ஆபத்து")
    ) {

        return (
            "இந்த பொருளின் தகவல்கள் அதில் உள்ள " +
            "பொருட்கள் மற்றும் அவற்றின் அளவைப் பொறுத்து " +
            "மாறுபடும். இறுதி AI பதிப்பில் பொருளின் " +
            "லேபிளை ஆய்வு செய்து விரிவான தகவல்கள் " +
            "தமிழில் வழங்கப்படும்."
        );

    }


    /* ---------- HINDI ---------- */

    if (
        question.includes("क्या") ||
        question.includes("हानि") ||
        question.includes("फायदा") ||
        question.includes("रसायन") ||
        question.includes("जोखिम")
    ) {

        return (
            "इस उत्पाद की जानकारी इसमें मौजूद सामग्री " +
            "और उनकी मात्रा पर निर्भर करती है। अंतिम " +
            "AI संस्करण उत्पाद के लेबल का विश्लेषण करके " +
            "विस्तृत जानकारी हिंदी में देगा।"
        );

    }


    /* ---------- DEFAULT ---------- */

    return (
        "I can provide information about the product, " +
        "its ingredients, benefits, possible risks " +
        "and safety precautions."
    );

}


/* =========================================================
   NAVIGATION
   ========================================================= */

document.querySelectorAll(
    ".header nav a"
).forEach(
    function (link) {

        link.addEventListener(
            "click",
            function (event) {

                const targetID =
                    this.getAttribute(
                        "href"
                    );


                const target =
                    document.querySelector(
                        targetID
                    );


                if (target) {

                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth"
                    });

                }

            }
        );

    }
);


/* =========================================================
   INITIAL SETTINGS
   ========================================================= */

loadingSection.style.display =
    "none";


resultsSection.style.display =
    "none";


previewContainer.style.display =
    "none";


/* =========================================================
   BACKEND CONNECTION TEST
   ========================================================= */

async function checkBackend() {

    try {

        const response =
            await fetch(
                `${API_URL}/`
            );


        if (response.ok) {

            console.log(
                "✅ ChemScan AI backend connected."
            );

        }

    }

    catch (error) {

        console.warn(
            "⚠️ Backend is not running."
        );

    }

}


/* Run backend test */

checkBackend();