document.addEventListener('DOMContentLoaded', () => {
    
    // === ИНФОРМАЦИЯ ОБ УСТРОЙСТВЕ ===
    
    document.getElementById('browser').innerText = navigator.userAgent.split(' ').slice(0, 2).join(' ');
    document.getElementById('platform').innerText = navigator.platform;
    document.getElementById('language').innerText = navigator.language;
    document.getElementById('resolution').innerText = `${screen.width} x ${screen.height}`;
    document.getElementById('colorDepth').innerText = screen.colorDepth;
    document.getElementById('orientation').innerText = screen.orientation ? screen.orientation.type : 'Неизвестно';
    document.getElementById('onlineStatus').innerText = navigator.onLine ? '🟢 Онлайн' : '🔴 Офлайн';
    
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    document.getElementById('connectionType').innerText = connection ? connection.effectiveType.toUpperCase() : 'Не поддерживается';
    document.getElementById('deviceMemory').innerText = navigator.deviceMemory || 'Неизвестно';

    if ('getBattery' in navigator) {
        navigator.getBattery().then(battery => {
            updateBattery(battery);
            battery.addEventListener('levelchange', () => updateBattery(battery));
        });
    } else {
        document.getElementById('batteryLevel').innerText = 'Не поддерживается';
        document.getElementById('batteryStatus').innerText = 'Не поддерживается';
    }

    function updateBattery(battery) {
        document.getElementById('batteryLevel').innerText = Math.round(battery.level * 100) + '%';
        document.getElementById('batteryStatus').innerText = battery.charging ? '⚡ Заряжается' : '🔋 От батареи';
    }

    window.addEventListener('online', () => document.getElementById('onlineStatus').innerText = '🟢 Онлайн');
    window.addEventListener('offline', () => document.getElementById('onlineStatus').innerText = '🔴 Офлайн');


    // === ГЕНЕРАТОР ПАРОЛЕЙ ===

    const passwordOutput = document.getElementById('passwordOutput');
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const lengthSlider = document.getElementById('passwordLength');
    const lengthValue = document.getElementById('lengthValue');
    const useUppercase = document.getElementById('useUppercase');
    const useNumbers = document.getElementById('useNumbers');
    const useSymbols = document.getElementById('useSymbols');
    const copyMessage = document.getElementById('copyMessage');

    const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
    const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    const secretWord = "SUCCESS";

    lengthSlider.addEventListener('input', () => { lengthValue.innerText = lengthSlider.value; });

    function generatePassword() {
        const length = parseInt(lengthSlider.value);
        const isSecret = Math.random() < 0.1;
        let password = '';

        if (isSecret) {
            let full = secretWord.repeat(Math.ceil(length / secretWord.length));
            password = full.substring(0, length);
            console.log("🤫 Secret!");
        } else {
            let chars = lowerChars;
            if (useUppercase.checked) chars += upperChars;
            if (useNumbers.checked) chars += numberChars;
            if (useSymbols.checked) chars += symbolChars;
            for (let i = 0; i < length; i++) {
                password += chars[Math.floor(Math.random() * chars.length)];
            }
        }
        passwordOutput.value = password;
        copyMessage.innerText = '';
    }

    generateBtn.addEventListener('click', generatePassword);

    copyBtn.addEventListener('click', () => {
        if (!passwordOutput.value) {
            copyMessage.innerText = '⚠️ Сначала сгенерируйте!';
            copyMessage.style.color = '#ffaa00';
            return;
        }
        passwordOutput.select();
        document.execCommand('copy');
        copyMessage.innerText = '✅ Скопировано!';
        copyMessage.style.color = '#00ff88';
        setTimeout(() => copyMessage.innerText = '', 2000);
    });

    generatePassword();


    // === 🎮 МИНИ-ИГРА "ЗАЩИТНИК" ===

    const gameCard = document.getElementById('gameCard');
    const openGameBtn = document.getElementById('openGameBtn');
    const closeGameBtn = document.getElementById('closeGameBtn');
    const gameModal = document.getElementById('gameModal');
    const gameCanvas = document.getElementById('gameCanvas');
    const ctx = gameCanvas.getContext('2d');
    const livesEl = document.getElementById('lives');
    const scoreEl = document.getElementById('score');
    const waveEl = document.getElementById('wave');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const finalScoreEl = document.getElementById('finalScore');
    const restartGameBtn = document.getElementById('restartGameBtn');
    const highScoreEl = document.getElementById('highScore');

    // Настройки игры
    let gameRunning = false;
    let score = 0;
    let lives = 3;
    let wave = 1;
    let highScore = localStorage.getItem('gameHighScore') || 0;
    highScoreEl.innerText = `🏆 Рекорд: ${highScore}`;

    // Игровые объекты
    const player = { x: 0, y: 0, width: 40, height: 40, color: '#00d9ff' };
    let bullets = [];
    let enemies = [];
    let particles = [];
    let enemySpawnTimer = 0;
    let enemySpawnInterval = 60;

    // Настройка canvas
    function resizeCanvas() {
        gameCanvas.width = gameCanvas.offsetWidth;
        gameCanvas.height = gameCanvas.offsetHeight;
        player.x = gameCanvas.width / 2;
        player.y = gameCanvas.height - 60;
    }

    // Класс пули
    class Bullet {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.width = 6;
            this.height = 15;
            this.speed = 8;
            this.color = '#00ff88';
        }

        update() {
            this.y -= this.speed;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
            ctx.shadowBlur = 0;
        }

        isOffScreen() {
            return this.y < 0;
        }
    }

    // Класс врага
    class Enemy {
        constructor() {
            this.width = 35;
            this.height = 35;
            this.x = Math.random() * (gameCanvas.width - this.width);
            this.y = -this.height;
            this.speed = 1.5 + (wave * 0.3);
            this.color = `hsl(${Math.random() * 60}, 100%, 50%)`;
            this.health = 1 + Math.floor(wave / 3);
        }

        update() {
            this.y += this.speed;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            
            // Рисуем врага как треугольник
            ctx.beginPath();
            ctx.moveTo(this.x + this.width/2, this.y + this.height);
            ctx.lineTo(this.x, this.y);
            ctx.lineTo(this.x + this.width, this.y);
            ctx.closePath();
            ctx.fill();
            
            ctx.shadowBlur = 0;

            // Полоска здоровья
            if (this.health > 1) {
                ctx.fillStyle = '#333';
                ctx.fillRect(this.x, this.y - 8, this.width, 4);
                ctx.fillStyle = '#00ff00';
                ctx.fillRect(this.x, this.y - 8, this.width * (this.health / (1 + Math.floor(wave / 3))), 4);
            }
        }

        isOffScreen() {
            return this.y > gameCanvas.height;
        }
    }

    // Класс частиц (взрыв)
    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 5 + 2;
            this.speedX = (Math.random() - 0.5) * 8;
            this.speedY = (Math.random() - 0.5) * 8;
            this.color = color;
            this.life = 1;
            this.decay = 0.03;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= this.decay;
            this.speedY += 0.2; // Гравитация
        }

        draw() {
            ctx.globalAlpha = this.life;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    // Создание взрыва
    function createExplosion(x, y, color) {
        for (let i = 0; i < 15; i++) {
            particles.push(new Particle(x, y, color));
        }
    }

    // Проверка столкновений
    function checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    // Старт игры
    function startGame() {
        resizeCanvas();
        gameRunning = true;
        score = 0;
        lives = 3;
        wave = 1;
        bullets = [];
        enemies = [];
        particles = [];
        enemySpawnInterval = 60;
        gameOverScreen.classList.remove('active');
        updateStats();
        gameLoop();
    }

    // Обновление статистики
    function updateStats() {
        livesEl.innerText = lives;
        scoreEl.innerText = score;
        waveEl.innerText = wave;
    }

    // Конец игры
    function gameOver() {
        gameRunning = false;
        finalScoreEl.innerText = score;
        gameOverScreen.classList.add('active');
        
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('gameHighScore', highScore);
            highScoreEl.innerText = `🏆 Рекорд: ${highScore}`;
        }
    }

    // Игровой цикл
    function gameLoop() {
        if (!gameRunning) return;

        // Очистка
        ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

        // Игрок (база)
        ctx.fillStyle = player.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = player.color;
        ctx.beginPath();
        ctx.moveTo(player.x, player.y - player.height);
        ctx.lineTo(player.x - player.width/2, player.y);
        ctx.lineTo(player.x + player.width/2, player.y);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Спавн врагов
        enemySpawnTimer++;
        if (enemySpawnTimer >= enemySpawnInterval) {
            enemies.push(new Enemy());
            enemySpawnTimer = 0;
            
            // Усложнение каждые 10 врагов
            if (score > 0 && score % 10 === 0) {
                wave++;
                enemySpawnInterval = Math.max(20, 60 - wave * 5);
                updateStats();
            }
        }

        // Обновление пуль
        bullets = bullets.filter(bullet => !bullet.isOffScreen());
        bullets.forEach(bullet => {
            bullet.update();
            bullet.draw();
        });

        // Обновление врагов
        enemies = enemies.filter(enemy => !enemy.isOffScreen());
        enemies.forEach(enemy => {
            enemy.update();
            enemy.draw();

            // Враг дошёл до базы
            if (enemy.y > gameCanvas.height - 50) {
                lives--;
                createExplosion(enemy.x + enemy.width/2, enemy.y, '#ff4757');
                updateStats();
                
                if (lives <= 0) {
                    gameOver();
                }
            }

            // Столкновение с пулей
            bullets.forEach((bullet, bulletIndex) => {
                if (checkCollision(
                    {x: bullet.x - bullet.width/2, y: bullet.y, width: bullet.width, height: bullet.height},
                    {x: enemy.x, y: enemy.y, width: enemy.width, height: enemy.height}
                )) {
                    enemy.health--;
                    bullets.splice(bulletIndex, 1);
                    
                    if (enemy.health <= 0) {
                        score += 10;
                        createExplosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2, enemy.color);
                        enemies.splice(enemies.indexOf(enemy), 1);
                        updateStats();
                    }
                }
            });
        });

        // Обновление частиц
        particles = particles.filter(p => p.life > 0);
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        requestAnimationFrame(gameLoop);
    }

    // Стрельба по клику
    gameCanvas.addEventListener('click', (e) => {
        if (!gameRunning) return;
        
        const rect = gameCanvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        
        bullets.push(new Bullet(mouseX, player.y - player.height));
    });

    // Движение игрока за мышкой
    gameCanvas.addEventListener('mousemove', (e) => {
        if (!gameRunning) return;
        
        const rect = gameCanvas.getBoundingClientRect();
        player.x = e.clientX - rect.left;
        
        // Ограничение по краям
        player.x = Math.max(player.width/2, Math.min(gameCanvas.width - player.width/2, player.x));
    });

    // Открытие игры
    openGameBtn.addEventListener('click', () => {
        gameModal.classList.add('active');
        setTimeout(() => {
            resizeCanvas();
            startGame();
        }, 100);
    });

    // Закрытие игры
    closeGameBtn.addEventListener('click', () => {
        gameModal.classList.remove('active');
        gameRunning = false;
    });

    // Рестарт
    restartGameBtn.addEventListener('click', () => {
        startGame();
    });

    // Закрытие по клику вне окна
    gameModal.addEventListener('click', (e) => {
        if (e.target === gameModal) {
            gameModal.classList.remove('active');
            gameRunning = false;
        }
    });


    // === 🎮 ФИЗИЧЕСКИЙ ДВИЖОК: 3D КУБЫ ===

    const physicsContainer = document.getElementById('physics-container');
    const CUBE_COUNT = 6;
    const CUBE_SIZE = 50;
    const cubes = [];
    
    const PHYSICS = {
        gravity: 0.15,
        friction: 0.99,
        bounce: 0.85,
        collisionDamping: 0.9
    };

    class Cube {
        constructor(id) {
            this.id = id;
            this.size = CUBE_SIZE;
            this.half = this.size / 2;
            this.x = Math.random() * (window.innerWidth - this.size);
            this.y = Math.random() * (window.innerHeight - this.size);
            this.vx = (Math.random() - 0.5) * 3;
            this.vy = (Math.random() - 0.5) * 3;
            this.rotX = Math.random() * 360;
            this.rotY = Math.random() * 360;
            this.rotSpeedX = (Math.random() - 0.5) * 2;
            this.rotSpeedY = (Math.random() - 0.5) * 2;
            this.isDragging = false;
            this.dragOffsetX = 0;
            this.dragOffsetY = 0;
            this.lastMouseX = 0;
            this.lastMouseY = 0;
            
            this.element = document.createElement('div');
            this.element.className = 'cube';
            this.element.innerHTML = `
                <div class="cube-face"></div><div class="cube-face"></div>
                <div class="cube-face"></div><div class="cube-face"></div>
                <div class="cube-face"></div><div class="cube-face"></div>
            `;
            physicsContainer.appendChild(this.element);
            this.bindEvents();
        }
        
        bindEvents() {
            this.element.addEventListener('mousedown', (e) => this.onMouseDown(e));
        }
        
        onMouseDown(e) {
            e.preventDefault();
            e.stopPropagation();
            this.isDragging = true;
            this.dragOffsetX = e.clientX - this.x;
            this.dragOffsetY = e.clientY - this.y;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
            this.vx = 0;
            this.vy = 0;
            document.addEventListener('mousemove', this.onMouseMove.bind(this));
            document.addEventListener('mouseup', this.onMouseUp.bind(this));
        }
        
        onMouseMove(e) {
            if (!this.isDragging) return;
            this.vx = (e.clientX - this.lastMouseX) * 0.5;
            this.vy = (e.clientY - this.lastMouseY) * 0.5;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
            this.x = e.clientX - this.dragOffsetX;
            this.y = e.clientY - this.dragOffsetY;
            this.updateVisual();
        }
        
        onMouseUp() {
            this.isDragging = false;
            document.removeEventListener('mousemove', this.onMouseMove.bind(this));
            document.removeEventListener('mouseup', this.onMouseUp.bind(this));
        }
        
        update(allCubes) {
            if (!this.isDragging) {
                this.vy += PHYSICS.gravity;
                this.vx *= PHYSICS.friction;
                this.vy *= PHYSICS.friction;
                this.x += this.vx;
                this.y += this.vy;
                
                const maxX = window.innerWidth - this.size;
                const maxY = window.innerHeight - this.size;
                
                if (this.x <= 0) { this.x = 0; this.vx *= -PHYSICS.bounce; }
                if (this.x >= maxX) { this.x = maxX; this.vx *= -PHYSICS.bounce; }
                if (this.y <= 0) { this.y = 0; this.vy *= -PHYSICS.bounce; }
                if (this.y >= maxY) { this.y = maxY; this.vy *= -PHYSICS.bounce; }
                
                for (let other of allCubes) {
                    if (other === this) continue;
                    this.checkCollision(other);
                }
            }
            
            this.rotX += this.rotSpeedX;
            this.rotY += this.rotSpeedY;
            this.updateVisual();
        }
        
        checkCollision(other) {
            const dx = (this.x + this.half) - (other.x + other.half);
            const dy = (this.y + this.half) - (other.y + other.half);
            const distance = Math.sqrt(dx * dx + dy * dy);
            const minDist = this.size;
            
            if (distance < minDist && distance > 0) {
                const nx = dx / distance;
                const ny = dy / distance;
                const overlap = minDist - distance;
                this.x += nx * overlap * 0.5;
                this.y += ny * overlap * 0.5;
                other.x -= nx * overlap * 0.5;
                other.y -= ny * overlap * 0.5;
                
                const dvx = this.vx - other.vx;
                const dvy = this.vy - other.vy;
                const dot = dvx * nx + dvy * ny;
                
                if (dot > 0) {
                    const impulse = dot * PHYSICS.collisionDamping;
                    this.vx -= impulse * nx;
                    this.vy -= impulse * ny;
                    other.vx += impulse * nx;
                    other.vy += impulse * ny;
                }
            }
        }
        
        updateVisual() {
            this.element.style.transform = `
                translate3d(${this.x}px, ${this.y}px, 0)
                rotateX(${this.rotX}deg)
                rotateY(${this.rotY}deg)
            `;
        }
    }

    for (let i = 0; i < CUBE_COUNT; i++) {
        cubes.push(new Cube(i));
    }

    function gameLoopPhysics() {
        for (let cube of cubes) {
            cube.update(cubes);
        }
        requestAnimationFrame(gameLoopPhysics);
    }
    
    gameLoopPhysics();


    // === 3D TILT ЭФФЕКТ ДЛЯ КАРТОЧЕК ===
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });
});