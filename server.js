const express = require('express');
const path = require('path');
const fs = require('fs');
const Sentiment = require('sentiment');

const app = express();
const PORT = process.env.PORT || 3000;
const sentiment = new Sentiment();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/analyze', (req, res) => {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: 'Valid text is required' });
    }

    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const totalWords = words.length;
    
    if (totalWords === 0) {
        return res.status(400).json({ error: 'Input must contain words' });
    }

    // Run the AFINN sentiment analysis
    const resultObj = sentiment.analyze(text);
    /* 
       resultObj contains:
       - score: Integer (absolute)
       - comparative: Float (score / tokens length)
       - tokens: Array of all words
       - words: Array of words that matched the AFINN dictionary
       - positive: Array of positive words
       - negative: Array of negative words
    */

    // Prepare advanced metrics
    const score = resultObj.score;
    const comparative = parseFloat(resultObj.comparative.toFixed(3));
    
    const positiveWords = resultObj.positive;
    const negativeWords = resultObj.negative;

    // We can map comparative score back into percentages for subjective visualization
    // comparative is usually between -5 and 5, mostly staying within -1 to 1 for long texts.
    // Let's cap and normalize it to 0-100% scale for chart representation.
    const clamp = (num, min, max) => Math.min(Math.max(num, min), max);
    
    let normalized = clamp(comparative, -1, 1); // treating +/- 1 as 100% polarity
    let positivePercent = 0;
    let negativePercent = 0;
    let neutralPercent = 0;

    if (normalized > 0) {
        positivePercent = Math.round(normalized * 100);
        neutralPercent = 100 - positivePercent;
    } else if (normalized < 0) {
        negativePercent = Math.round(Math.abs(normalized) * 100);
        neutralPercent = 100 - negativePercent;
    } else {
        neutralPercent = 100;
    }

    const payload = {
        totalWords,
        positivePercent,
        negativePercent,
        neutralPercent,
        metrics: {
            score: score,
            comparative: comparative,
            positiveWords: positiveWords,
            negativeWords: negativeWords
        },
        timestamp: new Date().toISOString()
    };

    // Data Persistence with FS module
    const logEntry = JSON.stringify(payload) + '\n';
    fs.appendFile(path.join(__dirname, 'history.log'), logEntry, (err) => {
        if (err) {
            console.error('Failed to write to history.log', err);
        }
    });

    res.json(payload);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
