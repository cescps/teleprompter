document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const textDisplay = document.getElementById('prompter-text');
    const textInput = document.getElementById('input-text');
    const loadTextBtn = document.getElementById('load-text');
    const playPauseBtn = document.getElementById('play-pause');
    const stopBtn = document.getElementById('stop');
    const restartBtn = document.getElementById('restart');
    const speedControl = document.getElementById('speed-control');
    const speedValue = document.getElementById('speed-value');
    const fontSizeControl = document.getElementById('font-size');
    const fontSizeValue = document.getElementById('font-size-value');
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const timeLeftDisplay = document.getElementById('time-left');
    const fullscreenToggle = document.getElementById('fullscreen-toggle');

    // State variables
    let isPlaying = false;
    let scrollInterval;
    let currentPosition = 0;
    let darkMode = localStorage.getItem('darkMode') === 'enabled';
    let totalDuration = 0;

    // Initialize dark mode
    if (darkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }

    // Update display text
    function updateDisplay() {
        const formattedText = textInput.value
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        textDisplay.innerHTML = formattedText || 'El text apareixerà aquí...';
        textDisplay.style.transform = 'translateY(0)';
        currentPosition = 0;

        // Center text vertically on start
        const displayHeight = document.querySelector('.prompter-window').offsetHeight;
        textDisplay.style.top = `${displayHeight / 2}px`;

        totalDuration = calculateDuration();
        updateTimeLeft();
    }

    // Calculate duration based on speed
    function calculateDuration() {
        const speed = Number(speedControl.value);
        return Math.ceil(textDisplay.offsetHeight / speed);
    }

    // Update time left
    function updateTimeLeft() {
        const remaining = Math.max(0, totalDuration - Math.abs(currentPosition / Number(speedControl.value)));
        const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
        const seconds = String(remaining % 60).padStart(2, '0');
        timeLeftDisplay.textContent = `Temps restant: ${minutes}:${seconds}`;
    }

    // Play/pause functionality
    function togglePlayPause() {
        if (isPlaying) {
            pauseScrolling();
            playPauseBtn.textContent = '▶';
        } else {
            startScrolling();
            playPauseBtn.textContent = '❚❚';
        }
        isPlaying = !isPlaying;
    }

    // Start scrolling
    function startScrolling() {
        clearInterval(scrollInterval);
        scrollInterval = setInterval(() => {
            currentPosition -= getSpeedValue() / 10;
            textDisplay.style.transform = `translateY(${currentPosition}px)`;
            updateTimeLeft();

            // Stop scrolling when the text ends
            const textBottom = textDisplay.offsetHeight + currentPosition;
            const displayHeight = document.querySelector('.prompter-window').offsetHeight;
            
            if (textBottom <= displayHeight / 2) {
                pauseScrolling();
                playPauseBtn.textContent = '▶';
                isPlaying = false;
            }
        }, 20);
    }

    // Pause scrolling
    function pauseScrolling() {
        clearInterval(scrollInterval);
    }

    // Stop scrolling
    function stopScrolling() {
        pauseScrolling();
        textDisplay.style.transform = 'translateY(0)';
        currentPosition = 0;
        playPauseBtn.textContent = '▶';
        isPlaying = false;
        updateTimeLeft();
    }

    // Get speed value
    function getSpeedValue() {
        return Number(speedControl.value);
    }

    // Update speed text
    function updateSpeedText() {
        const val = getSpeedValue();
        let speedText;
        
        if (val <= 2) speedText = "Molt lent";
        else if (val <= 4) speedText = "Lent";
        else if (val <= 6) speedText = "Normal";
        else if (val <= 8) speedText = "Ràpid";
        else speedText = "Molt ràpid";
        
        speedValue.textContent = speedText;
    }

    // Update font size
    function updateFontSize() {
        const fontSize = fontSizeControl.value + 'px';
        textDisplay.style.fontSize = fontSize;
        fontSizeValue.textContent = fontSize;
    }

    // Toggle dark mode
    darkModeToggle.addEventListener('click', () => {
        darkMode = !darkMode;
        if (darkMode) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'enabled');
            darkModeToggle.textContent = '☀️';
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'disabled');
            darkModeToggle.textContent = '🌙';
        }
    });

    // Add Ghibli-inspired animations
    function addGhibliEffects() {
        // Create occasional floating leaves
        setInterval(() => {
            if (Math.random() > 0.8) {
                const leaf = document.createElement('div');
                leaf.classList.add('leaf');
                leaf.style.left = `${Math.random() * 100}%`;
                document.body.appendChild(leaf);
                
                // Remove leaf after animation completes
                setTimeout(() => leaf.remove(), 20000);
            }
        }, 3000);
    }

    // Toggle fullscreen
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    // Event listeners
    loadTextBtn.addEventListener('click', updateDisplay);
    playPauseBtn.addEventListener('click', togglePlayPause);
    stopBtn.addEventListener('click', stopScrolling);
    restartBtn.addEventListener('click', updateDisplay);
    
    speedControl.addEventListener('input', () => {
        updateSpeedText();
        totalDuration = calculateDuration();
        updateTimeLeft();
        if (isPlaying) {
            pauseScrolling();
            startScrolling();
        }
    });
    
    fontSizeControl.addEventListener('input', updateFontSize);
    fullscreenToggle.addEventListener('click', toggleFullscreen);

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            togglePlayPause();
        } else if (e.code === 'ArrowUp') {
            e.preventDefault();
            speedControl.value = Math.min(10, parseInt(speedControl.value) + 1);
            updateSpeedText();
            totalDuration = calculateDuration();
            updateTimeLeft();
            if (isPlaying) {
                pauseScrolling();
                startScrolling();
            }
        } else if (e.code === 'ArrowDown') {
            e.preventDefault();
            speedControl.value = Math.max(1, parseInt(speedControl.value) - 1);
            updateSpeedText();
            totalDuration = calculateDuration();
            updateTimeLeft();
            if (isPlaying) {
                pauseScrolling();
                startScrolling();
            }
        } else if (e.code === 'Escape') {
            e.preventDefault();
            stopScrolling();
        } else if (e.code === 'KeyD' && e.ctrlKey) {
            e.preventDefault();
            darkModeToggle.click();
        } else if (e.code === 'KeyF' && e.ctrlKey) {
            e.preventDefault();
            toggleFullscreen();
        }
    });

    // Initialize
    updateSpeedText();
    updateFontSize();
    addGhibliEffects();
    updateTimeLeft();
});