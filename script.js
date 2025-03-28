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
    let scrollPixelsPerSecond = scrollSpeed * 20;
    let wordCount = 0; // Add variable to store word count for recalculations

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
        
        // Escape HTML and convert line breaks to <br> tags
        const escapedText = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
            .replace(/\n/g, '<br>');
            
        teleprompterContent.innerHTML = escapedText;
        teleprompterDisplay.scrollTop = 0;
        
        // Store word count for future calculations
        wordCount = text.split(/\s+/).length;
        
        // Calculate time based on current speed
        updateTotalTime();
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
        if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'r', 'R', 'Escape'].includes(event.key)) {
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
                    
                    // Recalculate total time when speed changes
                    updateTotalTime();
                    
                    // Update elapsed time based on scroll position
                    if (wordCount > 0) {
                        updateElapsedTimeFromScroll();
                    }
                }
                break;
            case 'ArrowDown':
                // Decrease speed
                if(scrollSpeed > 1) {
                    scrollSpeed--;
                    speedControl.value = scrollSpeed;
                    updateSpeedDisplay();
                    updateScrollPixelsPerSecond();
                    
                    // Recalculate total time when speed changes
                    updateTotalTime();
                    
                    // Update elapsed time based on scroll position
                    if (wordCount > 0) {
                        updateElapsedTimeFromScroll();
                    }
                } 
                break;
            case 'ArrowLeft':
                // Decrease font size
                if(fontSize > 20) {
                    fontSize -= 5;
                    fontSizeControl.value = fontSize;
                    updateFontSize();
                }
                break;
            case 'ArrowRight':
                // Increase font size
                if(fontSize < 150) {
                    fontSize += 5;
                    fontSizeControl.value = fontSize;
                    updateFontSize();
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

    // Speed control - updated to recalculate timer
    speedControl.addEventListener('input', function() {
        scrollSpeed = parseInt(this.value);
        updateSpeedDisplay();
        updateScrollPixelsPerSecond();
        
        // Recalculate total time when speed changes
        updateTotalTime();
        
        // Update elapsed time based on scroll position
        if (wordCount > 0) {
            updateElapsedTimeFromScroll();
        }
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
            
            // Start timer that updates based on scroll position
            timer = setInterval(function() {
                updateElapsedTimeFromScroll();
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

    // Calculate total time based on current speed
    function updateTotalTime() {
        // Base calculation on words per minute reading speed
        // Average reading speed is around 200-250 wpm
        // Speed 1 = 100 wpm (slow), Speed 10 = 400 wpm (fast)
        const wordsPerMinute = 100 + (scrollSpeed - 1) * 33.33;
        totalSeconds = Math.round((wordCount / wordsPerMinute) * 60);
        updateTimerDisplay();
    }
    
    // Update elapsed time based on scroll position
    function updateElapsedTimeFromScroll() {
        if (teleprompterDisplay.scrollHeight <= teleprompterDisplay.clientHeight) {
            // Content fits without scrolling
            elapsedSeconds = isPlaying ? totalSeconds : 0;
        } else {
            // Calculate percentage scrolled
            const scrollableDistance = teleprompterDisplay.scrollHeight - teleprompterDisplay.clientHeight;
            const scrollPercentage = teleprompterDisplay.scrollTop / scrollableDistance;
            
            // Set elapsed time based on percentage through content
            elapsedSeconds = Math.round(totalSeconds * scrollPercentage);
        }
        updateTimerDisplay();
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