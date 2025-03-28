document.addEventListener('DOMContentLoaded', () => {
    // Elements del DOM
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

    // Variables d'estat
    let isPlaying = false;
    let scrollInterval;
    let scrollSpeed = 35; // píxels per segon
    let currentPosition = 0;
    let darkMode = localStorage.getItem('darkMode') === 'enabled';

    // Dark mode initialization
    if (darkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<span class="icon">☀️</span>';
    }

    // Dark mode toggle
    darkModeToggle.addEventListener('click', () => {
        darkMode = !darkMode;
        if (darkMode) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'enabled');
            darkModeToggle.innerHTML = '<span class="icon">☀️</span>';
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'disabled');
            darkModeToggle.innerHTML = '<span class="icon">🌓</span>';
        }
    });

    // Funcionalitat principal
    function updateDisplay() {
        const formattedText = textInput.value
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        textDisplay.innerHTML = formattedText || 'El text apareixerà aquí...';
        textDisplay.style.transform = `translateY(0)`;
        currentPosition = 0;

        // Centrem el text verticalment al començar
        const displayHeight = document.querySelector('.text-display').offsetHeight;
        textDisplay.style.top = `${displayHeight / 2}px`;
    }

    function togglePlayPause() {
        if (isPlaying) {
            pauseScrolling();
            playPauseBtn.innerHTML = '<span class="icon">▶</span>';
        } else {
            startScrolling();
            playPauseBtn.innerHTML = '<span class="icon">❚❚</span>';
        }
        isPlaying = !isPlaying;
    }

    function startScrolling() {
        clearInterval(scrollInterval);
        scrollInterval = setInterval(() => {
            currentPosition -= getSpeedValue() / 10;
            textDisplay.style.transform = `translateY(${currentPosition}px)`;

            // Aturem l'scroll quan s'arriba al final del text
            const textBottom = textDisplay.offsetHeight + currentPosition;
            const displayHeight = document.querySelector('.text-display').offsetHeight;
            
            if (textBottom <= displayHeight / 2) {
                pauseScrolling();
                playPauseBtn.innerHTML = '<span class="icon">▶</span>';
                isPlaying = false;
            }
        }, 20);
    }

    function pauseScrolling() {
        clearInterval(scrollInterval);
    }

    function stopScrolling() {
        pauseScrolling();
        textDisplay.style.transform = `translateY(0)`;
        currentPosition = 0;
        playPauseBtn.innerHTML = '<span class="icon">▶</span>';
        isPlaying = false;
    }

    function getSpeedValue() {
        return Number(speedControl.value);
    }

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

    function updateFontSize() {
        const fontSize = fontSizeControl.value + 'px';
        textDisplay.style.fontSize = fontSize;
        fontSizeValue.textContent = fontSize;
    }

    // Afegim efectes visuals d'estil Ghibli
    function addGhibliEffects() {
        // Afegir animació d'un Soot Sprite vagant per la pàgina
        const sootSprite = document.querySelector('.soot-sprite');
        
        setInterval(() => {
            const xPos = Math.random() * window.innerWidth;
            const yPos = Math.random() * 100;
            
            sootSprite.style.transition = 'transform 8s ease-in-out';
            sootSprite.style.transform = `translate(${xPos}px, ${yPos}px)`;
        }, 8000);

        // Afegir petites fulles flotant ocasionalment
        setInterval(() => {
            if (Math.random() > 0.7) {
                const leaf = document.createElement('div');
                leaf.classList.add('leaf');
                leaf.style.position = 'absolute';
                leaf.style.left = `${Math.random() * 100}%`;
                leaf.style.top = '-20px';
                leaf.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
                leaf.style.opacity = '0.5';
                leaf.style.scale = `${0.5 + Math.random() * 0.5}`;
                
                document.querySelector('.container').appendChild(leaf);
                
                const leafAnim = leaf.animate(
                    [
                        { transform: 'translateY(0) rotate(' + (Math.random() * 360) + 'deg)' },
                        { transform: 'translateY(' + window.innerHeight + 'px) rotate(' + (Math.random() * 720) + 'deg)' }
                    ],
                    {
                        duration: 10000 + Math.random() * 5000,
                        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                    }
                );
                
                leafAnim.onfinish = () => leaf.remove();
            }
        }, 3000);
    }

    // Listeners d'events
    loadTextBtn.addEventListener('click', updateDisplay);
    playPauseBtn.addEventListener('click', togglePlayPause);
    stopBtn.addEventListener('click', stopScrolling);
    restartBtn.addEventListener('click', updateDisplay);
    
    speedControl.addEventListener('input', () => {
        updateSpeedText();
        if (isPlaying) {
            pauseScrolling();
            startScrolling();
        }
    });
    
    fontSizeControl.addEventListener('input', updateFontSize);

    // Control per teclat
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            togglePlayPause();
        } else if (e.code === 'ArrowUp') {
            e.preventDefault();
            speedControl.value = Math.min(10, parseInt(speedControl.value) + 1);
            updateSpeedText();
            if (isPlaying) {
                pauseScrolling();
                startScrolling();
            }
        } else if (e.code === 'ArrowDown') {
            e.preventDefault();
            speedControl.value = Math.max(1, parseInt(speedControl.value) - 1);
            updateSpeedText();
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
        }
    });

    // Inicialització
    updateSpeedText();
    updateFontSize();
    addGhibliEffects();
});