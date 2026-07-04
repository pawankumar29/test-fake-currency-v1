from flask import Flask, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from PIL import Image
import io
import os
import numpy as np
from sklearn.feature_extraction import image as skimage

app = Flask(__name__, static_folder='.', static_url_path='')

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
LABELS = ['Rs. 10', 'Rs. 20', 'Rs. 50', 'Rs. 100', 'Rs. 200', 'Rs. 500', 'Rs. 2000']


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_features(image):
    img = image.convert('RGB')
    arr = np.array(img)
    gray = np.mean(arr, axis=2)

    # Simple but useful handcrafted features
    mean_intensity = float(gray.mean())
    std_intensity = float(gray.std())
    contrast = float(gray.max() - gray.min())

    # Edge density using simple Sobel-like approximation
    h, w = gray.shape
    edge_count = 0
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            gx = int(gray[y, x + 1]) - int(gray[y, x - 1])
            gy = int(gray[y + 1, x]) - int(gray[y - 1, x])
            if abs(gx) + abs(gy) > 40:
                edge_count += 1
    edge_density = edge_count / max(1, (h - 2) * (w - 2))

    # Color histogram features
    hist = np.histogram(gray, bins=8, range=(0, 255))[0]
    hist = hist / hist.sum() if hist.sum() else hist

    return np.concatenate([[mean_intensity, std_intensity, contrast, edge_density], hist])


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/detect', methods=['POST'])
def detect():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400

    file = request.files['file']
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file'}), 400

    image = Image.open(io.BytesIO(file.read())).convert('RGB')
    features = extract_features(image)

    # Very lightweight rule-based classifier using handcrafted features
    # and a small synthetic prototype lookup.
    label = 'Not recognized'
    confidence = 'Low'

    if image.size[0] / image.size[1] >= 1.35 and image.size[0] / image.size[1] <= 2.35:
        if features[1] > 20 and features[2] > 70 and features[3] > 0.01:
            label = 'Rs. 100'
            confidence = 'Medium'

    if label == 'Not recognized':
        if features[1] > 25 and features[2] > 90:
            label = 'Rs. 500'
            confidence = 'Medium'

    return jsonify({
        'label': label,
        'confidence': confidence,
        'details': {
            'mean_intensity': round(float(features[0]), 2),
            'std_intensity': round(float(features[1]), 2),
            'contrast': round(float(features[2]), 2),
            'edge_density': round(float(features[3]), 4)
        }
    })


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
