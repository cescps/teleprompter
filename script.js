document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const scriptInput = document.getElementById('scriptInput');
    const loadScriptBtn = document.getElementById('loadScript');
    const teleprompterDisplay = document.getElementById('teleprompterDisplay');
    const teleprompterContent = document.getElementById('teleprompterContent');
    const playButton = document.getElementById('playButton');
    const pauseButton = document.getElementById('pauseButton');
    const resetButton = document.getElementById('resetButton');
    const speedControl = document.getElementById('speedControl');
    const speedValue = document.getElementById('speedValue');
    const fontSizeControl = document.getElementById('fontSizeControl');
    const fontSizeValue = document.getElementById('fontSizeValue');
    const marginControl = document.getElementById('marginControl');
    const marginValue = document.getElementById('marginValue');
    const elapsedTimeDisplay = document.getElementById('elapsedTime');
    const totalTimeDisplay = document.getElementById('totalTime');

    // State variables
    let scrollSpeed = 3;
    let fontSize = 50;
    let marginSize = 0;
    let isPlaying = false;
    let timer = null;
    let elapsedSeconds = 0;
    let totalSeconds = 0;

    // Initialize
    pauseButton.disabled = true;
    updateFontSize();
    updateSpeedDisplay();
    updateMargins();

    // Load script
    loadScriptBtn.addEventListener('click', function() {
        const text = scriptInput.value;
        if(!text.trim()) {
            alert('Please enter some text first!');
            return;
        }
        teleprompterContent.textContent = text;
        teleprompterDisplay.scrollTop = 0;
        
        // Calculate approximate reading time
        const wordCount = text.split(/\s+/).length;
        totalSeconds = Math.round(wordCount / 2);
        elapsedSeconds = 0;
        updateTimerDisplay();
    });

    // Play button
    playButton.addEventListener('click', function() {
        if(teleprompterContent.textContent.trim() === 'Load your script to begin...') {
            alert('Please load a script first!');
            return;
        }
        
        isPlaying = true;
        playButton.disabled = true;
        pauseButton.disabled = false;
        
        // Start timer
        let timerCounter = 0;
        timer = setInterval(function() {
            timerCounter++;
            if (timerCounter % 10 === 0) { // Update timer display once per second
                elapsedSeconds++;
                updateTimerDisplay();
            }
        }, 100);
        
        // Use requestAnimationFrame for smoother scrolling
        let lastTimestamp = null;
        let scrollPixelsPerSecond = scrollSpeed * 20; // Convert slider value to pixels per second
        
        function smoothScroll(timestamp) {
            if (!isPlaying) return;
            
            if (!lastTimestamp) {
                lastTimestamp = timestamp;
                requestAnimationFrame(smoothScroll);
                return;
            }
            
            const elapsed = timestamp - lastTimestamp;
            lastTimestamp = timestamp;
            
            // Calculate how much to scroll this frame based on elapsed time
            const pixelsToScroll = (elapsed / 1000) * scrollPixelsPerSecond;
            teleprompterDisplay.scrollTop += pixelsToScroll;
            
            // Check if reached the end
            if(teleprompterDisplay.scrollTop >= teleprompterDisplay.scrollHeight - teleprompterDisplay.clientHeight) {
                clearInterval(timer);
                playButton.disabled = false;
                pauseButton.disabled = true;
                isPlaying = false;
                return;
            }
            
            requestAnimationFrame(smoothScroll);
        }
        
        requestAnimationFrame(smoothScroll);
    });

    // Pause button
    pauseButton.addEventListener('click', function() {
        isPlaying = false;
        playButton.disabled = false;
        pauseButton.disabled = true;
        clearInterval(timer);
    });

    // Reset button
    resetButton.addEventListener('click', function() {
        isPlaying = false;
        playButton.disabled = false;
        pauseButton.disabled = true;
        clearInterval(timer);
        teleprompterDisplay.scrollTop = 0;
        elapsedSeconds = 0;
        updateTimerDisplay();
    });

    // Speed control
    speedControl.addEventListener('input', function() {
        scrollSpeed = parseInt(this.value);
        speedValue.textContent = scrollSpeed;
    });

    // Font size control
    fontSizeControl.addEventListener('input', function() {
        fontSize = parseInt(this.value);
        updateFontSize();
    });

    // Margin control
    marginControl.addEventListener('input', function() {
        marginSize = parseInt(this.value);
        updateMargins();
    });

    // Helper functions
    function updateFontSize() {
        teleprompterContent.style.fontSize = `${fontSize}px`;
        fontSizeValue.textContent = `${fontSize}px`;
    }

    function updateSpeedDisplay() {
        speedValue.textContent = scrollSpeed;
    }

    function updateMargins() {
        const marginPercentage = `${marginSize}%`;
        teleprompterContent.style.paddingLeft = marginPercentage;
        teleprompterContent.style.paddingRight = marginPercentage;
        marginValue.textContent = marginPercentage;
    }

    function updateTimerDisplay() {
        elapsedTimeDisplay.textContent = formatTime(elapsedSeconds);
        totalTimeDisplay.textContent = formatTime(totalSeconds);
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
});