from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)

# Allow frontend to communicate with backend
CORS(app)

# Upload folder
UPLOAD_FOLDER = "../uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.route("/")
def home():

    return jsonify({
        "status": "success",
        "message": "ChemScan AI backend is running!"
    })


@app.route("/analyze", methods=["POST"])
def analyze():

    # Check whether image was uploaded
    if "image" not in request.files:

        return jsonify({
            "status": "error",
            "message": "No image uploaded"
        }), 400


    image = request.files["image"]


    # Check filename
    if image.filename == "":

        return jsonify({
            "status": "error",
            "message": "Invalid image"
        }), 400


    # Save image
    image_path = os.path.join(
        UPLOAD_FOLDER,
        image.filename
    )

    image.save(image_path)


    # Temporary demo information
    # We will replace this with OCR + AI later

    result = {

        "status": "success",

        "product_name": "Sample Product",

        "ingredients": [
            "Sugar",
            "Caffeine",
            "Citric Acid",
            "Sodium Benzoate"
        ],

        "benefits":
            "Some ingredients may provide useful properties depending on their quantity and purpose.",

        "effects":
            "Excessive consumption or exposure to certain ingredients may cause unwanted effects.",

        "health_concerns":
            "Health concerns depend on the ingredient, concentration, exposure and individual factors.",

        "caution":
            "People with allergies, sensitivities or specific medical conditions should check the product label carefully.",

        "precautions":
            "Follow the product instructions and avoid excessive consumption or exposure.",

        "risk":
            "Moderate"
    }


    return jsonify(result)


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )