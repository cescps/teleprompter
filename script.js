document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const scriptInput = document.getElementById('scriptInput');
    const loadScriptBtn = document.getElementById('loadScript');
    const teleprompterDisplay = document.getElementById('teleprompterDisplay');
    const teleprompterContent = document.getElementById('teleprompterContent');
    const playButton = document.getElementById('playButton');
    const pauseButton = document.getElementById('pauseButton');
    const recordButton = document.getElementById('recordButton');
    const resetButton = document.getElementById('resetButton');
    const speedControl = document.getElementById('speedControl');
    const speedValue = document.getElementById('speedValue');
    const fontSizeControl = document.getElementById('fontSizeControl');
    const fontSizeValue = document.getElementById('fontSizeValue');
    const marginControl = document.getElementById('marginControl');
    const marginValue = document.getElementById('marginValue');
    const leftMarginGuide = document.getElementById('leftMarginGuide');
    const rightMarginGuide = document.getElementById('rightMarginGuide');
    const elapsedTimeDisplay = document.getElementById('elapsedTime');
    const totalTimeDisplay = document.getElementById('totalTime');

    // Teleprompter state
    let isPlaying = false;
    let isRecording = false;
    let scrollInterval;
    let timerInterval;
    let elapsedSeconds = 0;
    let totalSeconds = 0;
    let scrollSpeed = 3;
    let fontSize = 50;
    let marginSize = 0;

    // Initialize
    updateFontSize();
    updateSpeedDisplay();
    updateMargins();

    // Event Listeners
    loadScriptBtn.addEventListener('click', loadScript);
    playButton.addEventListener('click', startTeleprompter);
    pauseButton.addEventListener('click', pauseTeleprompter);
    recordButton.addEventListener('click', toggleRecording);
    resetButton.addEventListener('click', resetTeleprompter);
    speedControl.addEventListener('input', function() {
        scrollSpeed = parseInt(this.value);
        updateSpeedDisplay();
        if (isPlaying) {
            restartScroll();
        }
    });
    fontSizeControl.addEventListener('input', function() {
        fontSize = parseInt(this.value);
        updateFontSize();
    });
    marginControl.addEventListener('input', function() {
        marginSize = parseInt(this.value);
        updateMargins();
    });

    // Functions
    function loadScript() {
        const text = scriptInput.value;
        if (text.trim() === '') {
            alert('Please enter some text first!');
            return;
        }
        
        // Reset everything
        resetTeleprompter();
        
        // Load text into teleprompter
        teleprompterContent.textContent = text;
        
        // Estimate total time (rough calculation based on average reading speed)
        const wordCount = text.split(/\s+/).length;
        totalSeconds = Math.max(Math.round(wordCount / (scrollSpeed * 2)), 10);
        updateTimerDisplay();
    }

    function startTeleprompter() {
        if (teleprompterContent.textContent.trim() === '') {
            alert('Please load a script first!');
            return;
        }
        
        if (!isPlaying) {
            isPlaying = true;
            
            // Start scrolling
            restartScroll();
            
            // Start timer
            timerInterval = setInterval(updateTimer, 1000);
        }
    }

    function pauseTeleprompter() {
        isPlaying = false;
        clearInterval(scrollInterval);
        clearInterval(timerInterval);
    }

    function resetTeleprompter() {
        // Stop everything
        pauseTeleprompter();
        
        // Reset display position
        teleprompterDisplay.scrollTop = 0;
        
        // Reset timer
        elapsedSeconds = 0;
        updateTimerDisplay();
    }

    function toggleRecording() {
        isRecording = !isRecording;
        if (isRecording) {
            recordButton.textContent = 'Stop Recording';
            recordButton.style.backgroundColor = '#c0392b';
            alert('Recording started! (Note: This is a UI demonstration - no actual recording happens in this version)');
        } else {
            recordButton.textContent = 'Record';
            recordButton.style.backgroundColor = '#e74c3c';
            alert('Recording stopped!');
        }
    }

    function restartScroll() {
        clearInterval(scrollInterval);
        scrollInterval = setInterval(function() {
            teleprompterDisplay.scrollTop += scrollSpeed;
            
            // Auto-pause at the end
            if (teleprompterDisplay.scrollTop >= teleprompterDisplay.scrollHeight - teleprompterDisplay.clientHeight) {
                pauseTeleprompter();
            }
        }, 50);
    }

    function updateTimer() {
        elapsedSeconds++;
        if (elapsedSeconds >= totalSeconds) {
            clearInterval(timerInterval);
        }
        updateTimerDisplay();
    }

    function updateTimerDisplay() {
        elapsedTimeDisplay.textContent = formatTime(elapsedSeconds);
        totalTimeDisplay.textContent = formatTime(totalSeconds);
    }

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    function updateSpeedDisplay() {
        speedValue.textContent = scrollSpeed;
    }

    function updateFontSize() {
        teleprompterContent.style.fontSize = `${fontSize}px`;
        fontSizeValue.textContent = `${fontSize}px`;
    }

    function updateMargins() {
        const marginPercentage = `${marginSize}%`;
        teleprompterContent.style.paddingLeft = marginPercentage;
        teleprompterContent.style.paddingRight = marginPercentage;
        marginValue.textContent = marginPercentage;
        
        // Update margin guides
        leftMarginGuide.style.left = marginPercentage;
        rightMarginGuide.style.right = marginPercentage;
    }
});