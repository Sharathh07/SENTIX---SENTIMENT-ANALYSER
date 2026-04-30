# Sentix v3.0 – Premium Text Analytics & Sentiment Engine

Sentix is an intermediate-to-advanced data science oriented web application designed to ingest real-world text (like customer feedback or product reviews) and translate it into a quantitative, graphical "pulse report".

## 1. Project Overview

The objective of Sentix is to provide a clean, robust, bug-free dashboard utilizing modern web development practices. It marries an elegant **Glassmorphism-styled UI** on the frontend with an analytical **Node.js/Express backend** featuring the industry standard **AFINN-165 lexicography** for accurate semantic classification.

## 2. Technology Stack

- **Frontend Core**: Vanilla HTML5, CSS3, JavaScript (ES6+).
- **Frontend Visualization**: [Chart.js](https://www.chartjs.org/) via CDN.
- **Backend Framework**: [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/).
- **Sentiment Analytics**: The [`sentiment`](https://www.npmjs.com/package/sentiment) NPM package.
- **Data Persistence**: Node Native File System (`fs` module).
- **Styling Specs**: Premium Dark-Glassmorphism UI (CSS Variables, Flexbox, CSS Grid, Backdrop Filters). Font styling utilizes Google Fonts (`Outfit`).

## 3. Core Architecture & Features

### A. The Backend (`server.js`)
The backend acts as the semantic engine.
- **Data Ingestion (`POST /analyze`)**: Accepts JSON payloads `{"text": "your sentence here"}`.
- **Sentiment Analysis**:
  - Leverages the AFINN-165 dictionary. It computes not only the specific emotional words but intelligently maps their intensity (e.g. "spectacular" scores higher than "good") and calculates against negations (e.g. "not good").
- **Metrics Calculated**:
  - `score`: The raw cumulative polarity integer (total positive values minus negative values).
  - `comparative`: A crucial statistical ratio normalizing the `score` against the total number of words (tokens). Helps isolate subjectivity percentages accurately.
  - `positiveWords` / `negativeWords`: Arrays extracting the explicit trigger terms found in the payload.
- **Data Logging (`history.log`)**: Before sending JSON back to the client, the server utilizes `fs.appendFile` to write stringified copies of every analysis to a permanent `history.log` flat file store.

### B. The Frontend User Interface (`index.html` & `style.css`)
- **Theme**: Premium Dark Glassmorphism.
  - Deep `#05050f` backdrop populated with subtle animated radial gradient meshes.
  - Cards leverage `rgba` backgrounds and `backdrop-filter: blur(20px)` to appear as frosted glass.
  - Accents highlight in Neon Green (`#00ff88`), Neon Red (`#ff3366`), and Neon Blue (`#00e1ff`).
- **Dynamic Input Module**:
  - The textarea glows vibrantly when focused.
  - It tracks word length dynamically and applies constraints preventing analysis if the text is `< 5` or `> 500` words.
- **Analytical Presentation Dashboard**:
  - Evaluates the backend comparative score and renders a categorical **Diagnostic Title** (e.g. *Highly Positive*, *Leans Negative*, *Mixed*).
  - **Matches Keyword View**: Generates highlighted pill-boxes isolating specific "Positive Signals" and "Negative Signals", showing exactly what terms triggered the model.
  - Renders a strictly proportioned **Chart.js Doughnut Graph**.

### C. The Frontend Logic (`script.js`)
- Exclusively uses native DOM manipulation without heavy frontend frameworks (no React/Vue).
- Configures network handling with robust `async/await` and standardized `try/catch` error blockings.
- Implements simulated async processing delay UI loops (loading spinners) to prevent layout jumping and ensure smooth SaaS-like transitions before injecting the Chart rendering function.

## 4. Backend API Documentation

### `POST /analyze`
**Request Body**:
```json
{
  "text": "This application is absolutely amazing, but the setup was terrible."
}
```

**Response Format**:
```json
{
  "totalWords": 10,
  "positivePercent": 33,
  "negativePercent": 33,
  "neutralPercent": 34,
  "metrics": {
    "score": 0,
    "comparative": 0.0,
    "positiveWords": ["amazing"],
    "negativeWords": ["terrible"]
  },
  "timestamp": "2026-04-20T00:00:00.000Z"
}
```

## 5. Local Setup & Execution Guide

1. **Install Node Utilities**:
   Ensure you are in the application root: `e:\PROJECTS\FTONT END MINI\Sentix\`
2. **Install Dependencies**:
   ```bash
   npm install express
   npm install sentiment
   ```
3. **Run the Application via Dev Script**:
   ```bash
   npm run dev
   ```
4. **Access the System**:
   Navigate to `http://localhost:3000` in your web browser. 
5. **View Logs**:
   Look inside `history.log` in your VS Code workspace to watch raw JSON streams successfully appending over time!
