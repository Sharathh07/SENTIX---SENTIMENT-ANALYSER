document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('analyze-form');
    const textInput = document.getElementById('text-input');
    const wordCountSpan = document.getElementById('word-count');
    const wordCountBadge = document.querySelector('.word-count-badge');
    const analyzeBtn = document.getElementById('analyze-btn');
    
    const inputSection = document.getElementById('input-section');
    const loadingState = document.getElementById('loading-state');
    const resultsDashboard = document.getElementById('results-dashboard');
    const resetBtn = document.getElementById('reset-btn');

    const pulseText = document.getElementById('overall-pulse-text');
    const scoreVal = document.getElementById('score-val');
    const comparativeVal = document.getElementById('comparative-val');
    
    const posPillsContainer = document.getElementById('positive-pills');
    const negPillsContainer = document.getElementById('negative-pills');

    let sentimentChart = null;

    const countWords = (text) => {
        const words = text.trim().match(/\b\w+\b/g);
        return words ? words.length : 0;
    };

    textInput.addEventListener('input', () => {
        const count = countWords(textInput.value);
        wordCountSpan.textContent = count;

        if (count > 500) {
            wordCountBadge.classList.add('limit-reached');
            analyzeBtn.disabled = true;
        } else if (count >= 5) {
            wordCountBadge.classList.remove('limit-reached');
            analyzeBtn.disabled = false;
        } else {
            wordCountBadge.classList.remove('limit-reached');
            analyzeBtn.disabled = true;
        }
    });

    resetBtn.addEventListener('click', () => {
        textInput.value = '';
        wordCountSpan.textContent = '0';
        analyzeBtn.disabled = true;
        resultsDashboard.classList.add('hidden');
        inputSection.classList.remove('hidden');
        textInput.focus();
    });

    const renderPills = (container, words, type) => {
        container.innerHTML = '';
        if (!words || words.length === 0) {
            container.innerHTML = '<span style="color:#8892b0; font-size:12px">None Detected</span>';
            return;
        }
        
        // Remove duplicates just in case
        const uniqueWords = [...new Set(words)];
        uniqueWords.forEach(word => {
            const pill = document.createElement('span');
            pill.className = `keyword-pill pill-${type}`;
            pill.textContent = word;
            container.appendChild(pill);
        });
    };

    const renderChart = (positive, neutral, negative) => {
        const ctx = document.getElementById('sentimentChart').getContext('2d');
        
        if (sentimentChart) {
            sentimentChart.destroy();
        }

        Chart.defaults.color = '#8892b0';
        Chart.defaults.font.family = "'Outfit', sans-serif";

        sentimentChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Neutral', 'Negative'],
                datasets: [{
                    data: [positive, neutral, negative],
                    backgroundColor: [
                        '#00ff88', // Neon Green
                        'rgba(255,255,255,0.1)', // Glass White
                        '#ff3366'  // Neon Red
                    ],
                    borderColor: '#05050f',
                    borderWidth: 2,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 20 }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        titleFont: { size: 14, family: "'Outfit'" },
                        bodyFont: { size: 13, family: "'Outfit'" },
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: true
                    }
                },
                cutout: '72%'
            }
        });
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const text = textInput.value;
        const count = countWords(text);

        if (count < 5 || count > 500) return;

        inputSection.classList.add('hidden');
        loadingState.classList.remove('hidden');

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });

            if (!response.ok) throw new Error('Analysis Request Failed');

            const data = await response.json();

            // Simulate deep scan delay
            setTimeout(() => {
                loadingState.classList.add('hidden');
                resultsDashboard.classList.remove('hidden');

                // Bind Data
                const { score, comparative, positiveWords, negativeWords } = data.metrics;
                
                scoreVal.textContent = score > 0 ? `+${score}` : score;
                comparativeVal.textContent = comparative > 0 ? `+${comparative}` : comparative;

                // Diagnosis Text Logic
                pulseText.className = ''; 
                if (comparative > 0.2) {
                    pulseText.textContent = "Highly Positive";
                    pulseText.classList.add('pulse-high');
                } else if (comparative < -0.2) {
                    pulseText.textContent = "Highly Negative";
                    pulseText.classList.add('pulse-low');
                } else if (comparative > 0) {
                    pulseText.textContent = "Leans Positive";
                    pulseText.classList.add('pulse-high');
                } else if (comparative < 0) {
                    pulseText.textContent = "Leans Negative";
                    pulseText.classList.add('pulse-low');
                } else {
                    pulseText.textContent = "Neutral / Mixed";
                    pulseText.classList.add('pulse-mid');
                }

                // Append Pills
                renderPills(posPillsContainer, positiveWords, 'pos');
                renderPills(negPillsContainer, negativeWords, 'neg');

                // Render Visual Chart
                renderChart(data.positivePercent, data.neutralPercent, data.negativePercent);
            }, 1000);

        } catch (error) {
            console.error('Error:', error);
            alert('Failed to run sentiment analysis.');
            loadingState.classList.add('hidden');
            inputSection.classList.remove('hidden');
        }
    });

});
