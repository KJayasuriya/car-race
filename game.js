// Canvas variables
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/*Road properties*/
const roadWidth = 400;
const midline = canvas.width / 2;
const leftEdge = midline - roadWidth / 2;
const rightEdge = midline + roadWidth / 2;
let car = {
    x: midline - 25,
    y: canvas.height - 120,
    width: 50,
    height: 100,
    velocityX: 0,
    maxSpeed: 6,
    acceleration: 0.5,
    friction: 0.3
};
const laneWidth = roadWidth / 3;

const lanes = [
    leftEdge + (laneWidth - car.width) / 2,  // lane 1
    leftEdge + laneWidth + (laneWidth - car.width) / 2,  // lane 2
    leftEdge + 2 * laneWidth + (laneWidth - car.width) / 2  // lane 3
];

// Makes Road move based on this offset.
let roadOffset = 0;

// Game status variables
let gameOver = false;
let score = 0;

let enemies = [
    {
        x: lanes[0],
        y: -100,
        width: 50,
        height: 100
    },
    {
        x: lanes[1],
        y: -400,
        width: 50,
        height: 100
    }
];

let keys = {};

// Adds key event if key is pressed.
window.addEventListener("keydown", (event) => {
    keys[event.key] = true;

    if ((event.key === "r" || event.key === "R") && gameOver) {
        resetGame();
        gameLoop();
    }
});

// Removes key event if key is released.
window.addEventListener("keyup", (event) => {
    keys[event.key] = false;
});

/**
 * Below 4 conditions must be true for an Overlap of both car area (rectangular boxes)
 * - car's LEFT   < enemy's RIGHT
 * - car's RIGHT  > enemy's LEFT
 * - car's TOP    < enemy's BOTTOM
 * - car's BOTTOM > enemy's TOP
 * @param {Object} a The first rectangular Object. 
 * @param {Object} b The second rectangular Object.
 * @returns {boolean} True if the rectangles overlap, otherwise false.
 */
function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}
function getAvailableLanes(currentEnemy) {
    return lanes.filter(lane => {
        return !enemies.some(enemy =>
            enemy !== currentEnemy &&
            enemy.x === lane &&
            enemy.y < 250
        );
    });
}
function resetEnemy(enemy) {
    const availableLanes = getAvailableLanes(enemy);

    if (availableLanes.length > 0) {
        enemy.x = availableLanes[
            Math.floor(Math.random() * availableLanes.length)
        ];
        enemy.y = -enemy.height;
        score++;
    }
}
/**
 * - Updates the canvas based on keyboard inputs such as *arrow keys* and `[a,s,d,w]`
 * - Maintains the car is within the *Road* and *Canvas*.
 */
function update() {
    if (keys["ArrowLeft"] || keys["a"]) {
        car.velocityX -= car.acceleration;
    } else if (keys["ArrowRight"] || keys["d"]) {
        car.velocityX += car.acceleration;
    } else {
        if (car.velocityX > 0) {
            car.velocityX = Math.max(0, car.velocityX - car.friction);
        }
        if (car.velocityX < 0) {
            car.velocityX = Math.min(0, car.velocityX + car.friction);
        }
    }

    car.velocityX = Math.max(-car.maxSpeed, Math.min(car.maxSpeed, car.velocityX));
    car.x += car.velocityX;

    // Keep car inside canvas
    if (car.x < leftEdge) {
        car.x = leftEdge;
    }

    if (car.x + car.width > rightEdge) {
        car.x = rightEdge - car.width;
    }
    // Cap maximum speed to 12 as speed increases for every +20 score. 
    const currentSpeed = Math.min(12, 5 + score / 20);

    // Moving road
    roadOffset += currentSpeed;
    if (roadOffset >= 250) {
        roadOffset = 0;
    }
    for (const enemy of enemies) {
        enemy.y += currentSpeed;
        if (enemy.y > canvas.height) {
            resetEnemy(enemy);
        }
    }
    // check if collides.
    for (const enemy of enemies) {
        if (isColliding(car, enemy)) {
            gameOver = true;
        }
    }

}

function draw() {

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Road
    ctx.fillStyle = "gray";
    ctx.fillRect(leftEdge, 0, roadWidth, canvas.height);

    // Road borders
    ctx.fillStyle = "white";
    ctx.fillRect(leftEdge, 0, 5, canvas.height);
    ctx.fillRect(rightEdge, 0, 5, canvas.height);

    // Mid Lines
    for (let i = -1; i < 6; i++) {
        const y = i * 250 + roadOffset;
        ctx.fillRect(leftEdge + laneWidth, y, 10, 100);
        ctx.fillRect(leftEdge + 2 * laneWidth, y, 10, 100);
    }
    // Car
    ctx.fillStyle = "red";
    ctx.fillRect(
        car.x,
        car.y,
        car.width,
        car.height
    );
    // Enemy car
    for (const enemy of enemies) {
        ctx.fillStyle = "blue";
        ctx.fillRect(
            enemy.x,
            enemy.y,
            enemy.width,
            enemy.height
        );
    }
    ctx.fillStyle = "white";
    ctx.font = "25px Arial";
    ctx.fillText(`Score: ${score}`, 20, 40);
    if (gameOver) {
        ctx.fillStyle = "black";
        ctx.font = "40px Arial";
        ctx.fillText("GAME OVER!", 170, 300);
    }
}

function resetGame() {
    score = 0;
    roadOffset = 0;
    gameOver = false;

    car.x = midline - 25;
    car.y = canvas.height - 120;
    enemies[0].x = lanes[0];
    enemies[0].y = -100;

    enemies[1].x = lanes[1];
    enemies[1].y = -400;
}

/**
 * Repeatedly updates canvas, draws and renders Animation Frame.
 */
function gameLoop() {
    update();
    draw();
    if (!gameOver) {
        requestAnimationFrame(gameLoop);
    }

}

// Calling gameLoop to start the game.
gameLoop();