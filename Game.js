
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");
const levelText = document.getElementById("level");
const livesText = document.getElementById("lives");
const comboText = document.getElementById("combo");
const feverFill = document.getElementById("feverFill");
const message = document.getElementById("message");

const creamButton = document.getElementById("creamButton");
const toppingButton = document.getElementById("toppingButton");

let score = 0;
let coins = 0;
let level = 1;
let lives = 3;
let combo = 0;
let fever = 0;
let creamHeld = false;
let gameOver = false;
let lastTime = 0;
let foodCount = 0;

const foods = ["🍰", "🧁", "🍩", "🧇", "🍓", "🥐"];
const toppings = ["🍒", "🍓", "⭐", "🍫", "✨"];

let food = {};

function newFood() {
    foodCount++;

    food = {
        x: 45,
        y: 405,
        speed: 85 + level * 8,
        emoji: foods[(foodCount - 1) % foods.length],
        cream: false,
        topping: false,
        toppingEmoji: ""
    };

    message.textContent =
        "Hold cream when food reaches the cream machine!";
}

function updateStats() {
    scoreText.textContent = score;
    coinsText.textContent = coins;
    levelText.textContent = level;
    livesText.textContent = lives;
    comboText.textContent = combo;
    feverFill.style.width = fever + "%";
}

function loseLife() {
    lives--;
    combo = 0;
    creamHeld = false;

    if (lives <= 0) {
        lives = 0;
        gameOver = true;
        message.textContent = "Game over! Tap Restart Game.";
    } else {
        message.textContent = "Oops! Try the next food!";
        newFood();
    }

    updateStats();
}

function finishFood() {
    if (food.cream && food.topping) {
        const points = 10 + combo * 2;

        score += points;
        coins += 2;
        combo++;
        fever = Math.min(100, fever + 20);

        if (fever >= 100) {
            score += 50;
            coins += 10;
            fever = 0;
            message.textContent = "🔥 FEVER MODE! BONUS POINTS!";
        } else {
            message.textContent = "Perfect decoration! +" + points + " points!";
        }

        if (score >= level * 100) {
            level++;
            message.textContent = "🎉 LEVEL " + level + " UNLOCKED!";
        }

        updateStats();
        newFood();
    } else {
        loseLife();
    }
}

// Background and machines
function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#edc2df";
    ctx.fillRect(0, 0, 360, 500);

    ctx.fillStyle = "#f8d9eb";
    ctx.fillRect(0, 280, 360, 220);

    // Cream machine
    ctx.fillStyle = "#a36fa9";
    ctx.fillRect(120, 65, 120, 135);

    ctx.fillStyle = "#f3b5d4";
    ctx.fillRect(137, 82, 86, 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText("CREAM", 180, 132);

    ctx.fillStyle = "#81518b";
    ctx.fillRect(150, 200, 60, 30);

    ctx.fillStyle = "#777777";
    ctx.fillRect(169, 230, 22, 55);
    ctx.fillRect(174, 285, 12, 12);

    // Conveyor
    ctx.fillStyle = "#77717d";
    ctx.fillRect(0, 440, 360, 60);

    ctx.fillStyle = "#dddddd";

    for (let x = 20; x < 360; x += 55) {
        ctx.fillRect(x, 466, 28, 5);
    }

    ctx.fillStyle = "#80527f";
    ctx.font = "bold 13px Arial";

    ctx.fillText("CREAM", 180, 45);
    ctx.fillText("TOPPING", 260, 320);
    ctx.fillText("PACKING", 320, 385);
}

// Food and piped cream
function drawFood() {
    ctx.textAlign = "center";

    // Food item
    ctx.font = "48px Arial";
    ctx.fillText(food.emoji, food.x, food.y);

    // White piped cake cream
    if (food.cream) {
        ctx.save();
        ctx.translate(food.x, food.y - 28);

        ctx.fillStyle = "#fffaf0";
        ctx.strokeStyle = "#eadce8";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(-19, 5);
        ctx.bezierCurveTo(-29, -5, -20, -17, -11, -13);
        ctx.bezierCurveTo(-15, -25, 2, -32, 7, -19);
        ctx.bezierCurveTo(19, -24, 27, -10, 17, -3);
        ctx.bezierCurveTo(26, 4, 12, 10, 0, 8);
        ctx.bezierCurveTo(-10, 12, -17, 9, -19, 5);
        ctx.closePath();

        ctx.fill();
        ctx.stroke();

        // Cream swirl lines
        ctx.strokeStyle = "#e9d9e7";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(-10, 1);
        ctx.bezierCurveTo(-5, -10, 12, -10, 12, -2);
        ctx.bezierCurveTo(12, 3, 2, 5, 0, -2);
        ctx.stroke();

        ctx.restore();
    }

    // Topping
    if (food.topping) {
        ctx.font = "24px Arial";
        ctx.fillText(
            food.toppingEmoji,
            food.x + 18,
            food.y - 38
        );
    }
}

// Draw game
function draw() {
    drawBackground();
    drawFood();

    if (gameOver) {
        ctx.fillStyle = "rgba(30, 10, 35, 0.8)";
        ctx.fillRect(20, 190, 320, 100);

        ctx.fillStyle = "white";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", 180, 235);

        ctx.font = "15px Arial";
        ctx.fillText("Tap Restart Game", 180, 265);
    }
}

// Game movement
function update(delta) {
    if (gameOver) return;

    food.x += food.speed * delta;

    // Cream station
    if (
        creamHeld &&
        food.x >= 155 &&
        food.x <= 205 &&
        !food.cream
    ) {
        food.cream = true;
        message.textContent =
            "🍰 Cream applied! Now add a topping!";
    }

    if (food.x > 275 && !food.topping) {
        if (food.cream) {
            message.textContent =
                "Tap Add Topping before packing!";
        }
    }

    // Packing station
    if (food.x > 345) {
        finishFood();
    }
}

// Main animation
function gameLoop(time) {
    const delta = lastTime
        ? Math.min((time - lastTime) / 1000, 0.05)
        : 0;

    lastTime = time;

    update(delta);
    draw();

    requestAnimationFrame(gameLoop);
}

// Cream button
creamButton.addEventListener("pointerdown", function(event) {
    event.preventDefault();

    if (!gameOver) {
        creamHeld = true;
    }
});

function releaseCream() {
    creamHeld = false;
}

creamButton.addEventListener("pointerup", releaseCream);
creamButton.addEventListener("pointercancel", releaseCream);
creamButton.addEventListener("pointerleave", releaseCream);

// Topping button
toppingButton.addEventListener("click", function() {
    if (gameOver) return;

    if (
        food.cream &&
        food.x >= 200 &&
        food.x <= 345
    ) {
        food.topping = true;

        food.toppingEmoji =
            toppings[Math.floor(Math.random() * toppings.length)];

        message.textContent =
            "🍒 Topping added! Ready for packing!";
    } else {
        message.textContent =
            "Wait for cream and the topping station!";
    }
});

// Restart button
function restartGame() {
    score = 0;
    coins = 0;
    level = 1;
    lives = 3;
    combo = 0;
    fever = 0;

    gameOver = false;
    creamHeld = false;

    updateStats();
    newFood();
    draw();
}

// Start
updateStats();
newFood();
requestAnimationFrame(gameLoop);


