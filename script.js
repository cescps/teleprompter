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
    const togglePresentationModeBtn = document.getElementById('togglePresentationMode');
    const exitPresentationModeBtn = document.getElementById('exitPresentationMode');
    const appContainer = document.getElementById('app');

    // State variables
    let scrollSpeed = 3;
    let fontSize = 50;
    let marginSize = 0;
    let isPlaying = false;
    let timer = null;
    let elapsedSeconds = 0;
    let totalSeconds = 0;
    let scrollPixelsPerSecond = scrollSpeed * 20; // Add this line to track current pixel scroll rate

    // Initialize
    pauseButton.disabled = true;
    updateFontSize();
    updateSpeedDisplay();
    updateMargins();

    // Presentation mode toggle
    togglePresentationModeBtn.addEventListener('click', function() {
        enterPresentationMode();
    });

    exitPresentationModeBtn.addEventListener('click', function() {
        exitPresentationMode();
    });

    function enterPresentationMode() {
        appContainer.classList.remove('edit-mode');
        appContainer.classList.add('presentation-mode');
        exitPresentationModeBtn.classList.remove('hidden');
        
        // If there's text, load it to the teleprompter if not already loaded
        if (scriptInput.value.trim() && teleprompterContent.textContent === 'Load your script to begin...') {
            loadScript();
        }
    }

    function exitPresentationMode() {
        appContainer.classList.remove('presentation-mode');
        appContainer.classList.add('edit-mode');
        exitPresentationModeBtn.classList.add('hidden');
        
        // Pause if playing
        if (isPlaying) {
            togglePlayPause();
        }
    }

    // Load script
    loadScriptBtn.addEventListener('click', loadScript);

    function loadScript() {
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
    }

    // Play button
    playButton.addEventListener('click', function() {
        togglePlayPause();
    });

    // Pause button
    pauseButton.addEventListener('click', function() {
        togglePlayPause();
    });

    // Reset button
    resetButton.addEventListener('click', function() {
        resetTeleprompter();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(event) {
        // Prevent default actions for these keys to avoid scrolling the page
        if(['ArrowUp', 'ArrowDown', ' ', 'r', 'R', 'Escape'].includes(event.key)) {
            event.preventDefault();
        }
        
        switch(event.key) {
            case 'ArrowUp':
                // Increase speed
                if(scrollSpeed < 10) {
                    scrollSpeed++;
                    speedControl.value = scrollSpeed;
                    updateSpeedDisplay();
                    updateScrollPixelsPerSecond();
                }
                break;
            case 'ArrowDown':
                // Decrease speed
                if(scrollSpeed > 1) {
                    scrollSpeed--;
                    speedControl.value = scrollSpeed;
                    updateSpeedDisplay();
                    updateScrollPixelsPerSecond();
                }
                break;
            case ' ':
                // Toggle play/pause
                togglePlayPause();
                break;
            case 'r':
            case 'R':
                // Reset
                resetTeleprompter();
                break;
            case 'Escape':
                // Exit presentation mode
                if (appContainer.classList.contains('presentation-mode')) {
                    exitPresentationMode();
                }
                break;
        }
    });

    // Speed control - updated to work in real-time
    speedControl.addEventListener('input', function() {
        scrollSpeed = parseInt(this.value);
        updateSpeedDisplay();
        updateScrollPixelsPerSecond();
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
    function togglePlayPause() {
        if(teleprompterContent.textContent.trim() === 'Load your script to begin...') {
            alert('Please load a script first!');
            return;
        }
        
        if(isPlaying) {
            // Pause
            isPlaying = false;
            playButton.disabled = false;
            pauseButton.disabled = true;
            clearInterval(timer);
        } else {
            // Play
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
            startSmoothScroll();
        }
    }
    
    function startSmoothScroll() {
        let lastTimestamp = null;
        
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
    }
    
    function resetTeleprompter() {
        isPlaying = false;
        playButton.disabled = false;
        pauseButton.disabled = true;
        clearInterval(timer);
        teleprompterDisplay.scrollTop = 0;
        elapsedSeconds = 0;
        updateTimerDisplay();
    }
    
    function updateScrollPixelsPerSecond() {
        scrollPixelsPerSecond = scrollSpeed * 20;
    }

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