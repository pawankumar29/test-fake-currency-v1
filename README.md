# Indian Currency Note Detector

A lightweight, browser-only web app for estimating the denomination of an uploaded Indian banknote image. It uses local image analysis in the browser with no server-side code and no external API calls.

## Features

- Upload a photo of a banknote from your computer.
- Preview the uploaded image inside the app.
- Estimate the denomination from a simple local visual classifier.
- Reject images that do not look like a genuine note profile.
- Includes built-in sample images for quick testing.

## How to run locally

### Option 1: Run the Python backend

1. Install Python dependencies:

```bash
pip install -r requirements.txt
```

2. Start the Flask app:

```bash
python app.py
```

3. Open:

```text
http://localhost:5000/
```

### Option 2: Run with Docker

From the project folder, run:

```bash
docker compose up --build
```

Then open:

```text
http://localhost:8080/
```

To stop it:

```bash
docker compose down
```

## Approach

The app performs a browser-side analysis of the uploaded image's pixels:

- It reads the image into a canvas.
- It samples color values and calculates dominant hue, saturation, brightness, and aspect ratio.
- It compares those values to a set of simple note profiles for Rs. 10, Rs. 20, Rs. 50, Rs. 100, Rs. 200, and Rs. 500.

### Model and libraries

- No external machine-learning model is used.
- No third-party libraries are required.
- The logic is implemented with plain HTML, CSS, and JavaScript.

### Limitations

This is a demo-grade heuristic classifier rather than a certified anti-counterfeit system. It works best for clear photos with visible note color and a note-like shape. Accuracy can be reduced by poor lighting, cropped images, noisy backgrounds, or fake notes that visually resemble the target profiles.

## AI tools used

- GitHub Copilot for implementation and code generation.
