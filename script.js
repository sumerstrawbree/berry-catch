
/* =========================================
   BERRY CATCH
   Mobile: Drag finger left and right
   Desktop: Use left and right arrow keys
========================================= */

/* ASSETS */
let backgroundImg;
let dayBackgroundImg;
let nightBackgroundImg;
let strawberryImg;
let rottenStrawberryImg;

let characterImages = [];

const characterNames = [
  "Mastermind Statements",
  "Sumer Strawbree",
  "EJJ",
  "Hamster Buddy"
];

const characterFiles = [
  "BUG.png",
  "SumerStrawbree.png",
  "EJJ.png",
  "HamsterBuddy.png"
];

/* GAME SETTINGS */
const GAME_WIDTH = 400;
const GAME_HEIGHT = 400;
const GAME_DURATION = 90;
const STARTING_LIVES = 5;

let gameState = "home";

let selectedCharacter = 1;
let selectedDifficulty = "medium";

let catcher;
let fallingObjects = [];

let score = 0;
let lives = STARTING_LIVES;
let highScore = 0;

let gameStartTime = 0;
let remainingTime = GAME_DURATION;

let draggingCatcher = false;

/* DIFFICULTY SETTINGS */
const difficulties = {
  easy: {
    name: "EASY",
    description: "Slower strawberries",
    speed: 2,
    spawnRate: 65
  },

  medium: {
    name: "MEDIUM",
    description: "A balanced challenge",
    speed: 3,
    spawnRate: 48
  },

  hard: {
    name: "HARD",
    description: "Faster strawberries",
    speed: 4.5,
    spawnRate: 35
  }
};

/* STRAWBERRY SETTINGS */
const OBJECT_SIZE = 38;

let objectSpawnCounter = 0;
let currentBackground = "day";

/* DAY / NIGHT */
let lastBackgroundChange = 0;

/* COMBOS */
let consecutiveCatches = 0;
let comboMessage = "";
let comboMessageTimer = 0;

/* AFFIRMATIONS */
const affirmations = [
  "YOU'RE AMAZING!",
  "KEEP GOING!",
  "YOU'VE GOT THIS!",
  "YOU ARE CONFIDENT!",
  "LOOK AT YOU GO!",
  "BELIEVE IN YOURSELF!",
  "YOU ARE CAPABLE!",
  "KEEP SHINING!"
];

let currentAffirmation = "";
let affirmationTimer = 0;

/* SCORE ANIMATION */
let scoreAnimation = "";
let scoreAnimationTimer = 0;

/* PAUSE */
let previousGameState = "playing";

/* POINTER */
let lastPointerActionTime = 0;

/* =========================================
   PRELOAD
========================================= */

function preload() {
  backgroundImg = loadImage("assets/background.png");
  dayBackgroundImg = loadImage("assets/Day.png");
  nightBackgroundImg = loadImage("assets/Night.png");

  strawberryImg = loadImage("assets/Strawberry.png");
  rottenStrawberryImg = loadImage("assets/Rottenstrawberry.png");

  for (let i = 0; i < characterFiles.length; i++) {
    characterImages[i] = loadImage("assets/" + characterFiles[i]);
  }
}

/* =========================================
   SETUP
========================================= */

function setup() {
  createCanvas(GAME_WIDTH, GAME_HEIGHT);

  imageMode(CORNER);
  textAlign(CENTER, CENTER);

  highScore = Number(localStorage.getItem("berryCatchHighScore")) || 0;

  catcher = {
    x: width / 2,
    y: height - 75,
    width: 78,
    height: 82,
    speed: 5
  };

  textFont("Arial");
}

/* =========================================
   DRAW
========================================= */

function draw() {
  background(255);

  if (gameState === "home") {
    drawHomeScreen();
  }

  else if (gameState === "characterSelect") {
    drawCharacterSelectScreen();
  }

  else if (gameState === "difficultySelect") {
    drawDifficultySelectScreen();
  }

  else if (gameState === "loading") {
    drawLoadingScreen();
  }

  else if (gameState === "countdown") {
    drawCountdownScreen();
  }

  else if (gameState === "playing") {
    playGame();
  }

  else if (gameState === "paused") {
    drawPausedScreen();
  }

  else if (gameState === "gameOver") {
    drawGameOverScreen();
  }
}

/* =========================================
   HOME SCREEN
========================================= */

function drawHomeScreen() {
  drawBackgroundImage(backgroundImg);

  fill(255);
  textSize(38);
  textStyle(BOLD);
  text("BERRY CATCH", width / 2, 105);

  textStyle(NORMAL);
  textSize(15);
  text("Catch the strawberries!", width / 2, 145);

  drawButton(width / 2 - 75, 205, 150, 48, "START GAME");

  fill(255);
  textSize(13);
  text("HIGH SCORE: " + highScore, width / 2, 285);

  textSize(11);
  text("Desktop: Arrow keys  |  Mobile: Drag to move", width / 2, 330);
}

/* =========================================
   CHARACTER SELECTION
========================================= */

function drawCharacterSelectScreen() {
  drawBackgroundImage(backgroundImg);

  fill(255);
  textSize(25);
  textStyle(BOLD);
  text("CHOOSE YOUR CHARACTER", width / 2, 48);

  textStyle(NORMAL);

  for (let i = 0; i < characterImages.length; i++) {
    let x = 50 + i * 100;
    let y = 145;

    if (i === selectedCharacter) {
      stroke(255, 220, 70);
      strokeWeight(4);
      noFill();
      rect(x - 35, y - 48, 70, 115, 12);
    }

    noStroke();

    if (characterImages[i]) {
      image(
        characterImages[i],
        x - 28,
        y - 40,
        56,
        65
      );
    }

    fill(255);
    textSize(9);
    text(characterNames[i], x, y + 39);

    if (i === selectedCharacter) {
      fill(255, 230, 80);
      textSize(10);
      text("SELECTED", x, y + 55);
    }
  }

  drawButton(width / 2 - 75, 275, 150, 45, "CONTINUE");

  fill(255);
  textSize(11);
  text("Tap a character to select", width / 2, 345);
}

/* =========================================
   DIFFICULTY SELECTION
========================================= */

function drawDifficultySelectScreen() {
  drawBackgroundImage(backgroundImg);

  fill(255);
  stroke(255, 255, 255, 180);
  strokeWeight(2);
  rect(25, 20, 350, 365, 18);

  noStroke();

  fill(255);
  textStyle(BOLD);
  textSize(25);
  text("SELECT DIFFICULTY", width / 2, 65);

  textStyle(NORMAL);

  let options = [
    { key: "easy", y: 115 },
    { key: "medium", y: 190 },
    { key: "hard", y: 265 }
  ];

  for (let option of options) {
    let difficulty = difficulties[option.key];
    let selected = selectedDifficulty === option.key;

    fill(selected ? color(255, 210, 90) : color(255, 255, 255, 210));
    rect(55, option.y, 290, 60, 12);

    fill(65, 45, 65);
    textStyle(BOLD);
    textSize(16);
    text(difficulty.name, width / 2, option.y + 17);

    textStyle(NORMAL);
    textSize(11);
    text(difficulty.description, width / 2, option.y + 38);

    if (selected) {
      textSize(9);
      text("SELECTED", width / 2, option.y + 52);
    }
  }

  drawButton(width / 2 - 75, 345, 150, 38, "PLAY");

  textStyle(NORMAL);
}

/* =========================================
   LOADING SCREEN
========================================= */

function drawLoadingScreen() {
  drawBackgroundImage(backgroundImg);

  fill(255);
  textStyle(BOLD);
  textSize(30);
  text("GET READY!", width / 2, 165);

  textStyle(NORMAL);
  textSize(16);
  text("Loading Berry Catch...", width / 2, 210);

  let elapsed = millis() - loadingStartTime;

  let progress = constrain(elapsed / 3000, 0, 1);

  fill(255, 255, 255, 100);
  rect(75, 250, 250, 14, 8);

  fill(255, 220, 80);
  rect(75, 250, 250 * progress, 14, 8);

  if (elapsed >= 3000) {
    gameState = "countdown";
    countdownStartTime = millis();
  }
}

let loadingStartTime = 0;
let countdownStartTime = 0;

/* =========================================
   COUNTDOWN SCREEN
========================================= */

function drawCountdownScreen() {
  drawBackgroundImage(dayBackgroundImg);

  let elapsed = millis() - countdownStartTime;
  let number = 3 - floor(elapsed / 1000);

  fill(255);
  textStyle(BOLD);

  if (number > 0) {
    textSize(75);
    text(number, width / 2, height / 2);
  } else {
    textSize(55);
    text("GO!", width / 2, height / 2);
  }

  if (elapsed >= 4000) {
    gameState = "playing";
    gameStartTime = millis();
    remainingTime = GAME_DURATION;
  }
}

/* =========================================
   GAMEPLAY
========================================= */

function playGame() {
  updateTimer();
  updateBackground();

  if (remainingTime <= 0 || lives <= 0) {
    endGame();
    return;
  }

  drawGameplayBackground();

  moveCatcher();
  spawnObjects();
  updateObjects();

  drawCatcher();
  drawHUD();
  drawPauseButton();

  updateAnimations();
}

/* =========================================
   BACKGROUND
========================================= */

function drawBackgroundImage(img) {
  if (img) {
    image(img, 0, 0, width, height);
  } else {
    background(160, 190, 230);
  }
}

function drawGameplayBackground() {
  if (currentBackground === "day") {
    drawBackgroundImage(dayBackgroundImg);
  } else {
    drawBackgroundImage(nightBackgroundImg);
  }
}

function updateBackground() {
  if (score >= lastBackgroundChange + 30) {
    lastBackgroundChange += 30;

    if (currentBackground === "day") {
      currentBackground = "night";
    } else {
      currentBackground = "day";
    }
  }
}

/* =========================================
   TIMER
========================================= */

function updateTimer() {
  let elapsed = floor((millis() - gameStartTime) / 1000);
  remainingTime = max(0, GAME_DURATION - elapsed);
}

/* =========================================
   CATCHER MOVEMENT
========================================= */

function moveCatcher() {
  if (!catcher) return;

  // Desktop keyboard controls.
  // Mobile movement is handled by touchStarted()
  // and touchMoved() below.

  if (keyIsDown(LEFT_ARROW)) {
    catcher.x -= catcher.speed;
  }

  if (keyIsDown(RIGHT_ARROW)) {
    catcher.x += catcher.speed;
  }

  catcher.x = constrain(
    catcher.x,
    catcher.width / 2,
    width - catcher.width / 2
  );
}

/* =========================================
   DRAW CATCHER
========================================= */

function drawCatcher() {
  let selectedImage = characterImages[selectedCharacter];

  if (selectedImage) {
    image(
      selectedImage,
      catcher.x - catcher.width / 2,
      catcher.y - catcher.height / 2,
      catcher.width,
      catcher.height
    );
  } else {
    fill(255, 100, 150);
    noStroke();
    rect(
      catcher.x - catcher.width / 2,
      catcher.y - catcher.height / 2,
      catcher.width,
      catcher.height,
      12
    );
  }
}

/* =========================================
   STRAWBERRY SPAWNING
========================================= */

function spawnObjects() {
  objectSpawnCounter++;

  let settings = difficulties[selectedDifficulty];

  if (objectSpawnCounter >= settings.spawnRate) {
    objectSpawnCounter = 0;

    let isRotten = random() < 0.25;

    let object = {
      x: random(OBJECT_SIZE / 2, width - OBJECT_SIZE / 2),
      y: -OBJECT_SIZE,
      size: OBJECT_SIZE,
      speed: random(settings.speed * 0.75, settings.speed * 1.25),
      rotten: isRotten
    };

    fallingObjects.push(object);
  }
}

/* =========================================
   UPDATE FALLING OBJECTS
========================================= */

function updateObjects() {
  for (let i = fallingObjects.length - 1; i >= 0; i--) {
    let object = fallingObjects[i];

    object.y += object.speed;

    drawFallingObject(object);

    if (checkCollision(object, catcher)) {
      if (object.rotten) {
        loseLife();
        consecutiveCatches = 0;
      } else {
        catchStrawberry();
      }

      fallingObjects.splice(i, 1);
      continue;
    }

    if (object.y - object.size / 2 > height) {
      if (!object.rotten) {
        loseLife();
        consecutiveCatches = 0;
        showScoreAnimation("-1 LIFE");
      }

      fallingObjects.splice(i, 1);
    }
  }
}

/* =========================================
   DRAW FALLING OBJECT
========================================= */

function drawFallingObject(object) {
  let img = object.rotten ? rottenStrawberryImg : strawberryImg;

  if (img) {
    image(
      img,
      object.x - object.size / 2,
      object.y - object.size / 2,
      object.size,
      object.size
    );
  } else {
    noStroke();
    fill(object.rotten ? color(100, 80, 70) : color(230, 40, 80));
    ellipse(object.x, object.y, object.size);
  }
}

/* =========================================
   COLLISION DETECTION
========================================= */

function checkCollision(object, player) {
  // The collider is slightly smaller than the
  // character image to reduce false collisions.

  let playerColliderWidth = player.width * 0.72;
  let playerColliderHeight = player.height * 0.72;

  let playerLeft = player.x - playerColliderWidth / 2;
  let playerRight = player.x + playerColliderWidth / 2;
  let playerTop = player.y - playerColliderHeight / 2;
  let playerBottom = player.y + playerColliderHeight / 2;

  let objectLeft = object.x - object.size / 2;
  let objectRight = object.x + object.size / 2;
  let objectTop = object.y - object.size / 2;
  let objectBottom = object.y + object.size / 2;

  return (
    playerLeft < objectRight &&
    playerRight > objectLeft &&
    playerTop < objectBottom &&
    playerBottom > objectTop
  );
}

/* =========================================
   CATCH STRAWBERRY
========================================= */

function catchStrawberry() {
  score++;
  consecutiveCatches++;

  showScoreAnimation("+1");

  if (consecutiveCatches % 5 === 0) {
    score += 5;
    showComboMessage("+5 COMBO BONUS!");
    showAffirmation();
  }

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("berryCatchHighScore", highScore);
  }
}

/* =========================================
   LOSE LIFE
========================================= */

function loseLife() {
  lives = max(0, lives - 1);
}

/* =========================================
   HUD
========================================= */

function drawHUD() {
  fill(0, 0, 0, 150);
  noStroke();
  rect(0, 0, width, 48);

  fill(255);
  textStyle(BOLD);
  textSize(13);

  textAlign(LEFT, CENTER);
  text("SCORE: " + score, 12, 17);
  text("LIVES: " + lives, 12, 35);

  textAlign(CENTER, CENTER);
  text("TIME: " + remainingTime, width / 2, 25);

  textAlign(RIGHT, CENTER);
  text("BEST: " + highScore, width - 12, 25);

  textAlign(CENTER, CENTER);
  textStyle(NORMAL);

  if (currentAffirmation && affirmationTimer > 0) {
    fill(255, 245, 130);
    textStyle(BOLD);
    textSize(16);
    text(currentAffirmation, width / 2, 80);
    textStyle(NORMAL);
  }

  if (comboMessage && comboMessageTimer > 0) {
    fill(255, 230, 90);
    textStyle(BOLD);
    textSize(18);
    text(comboMessage, width / 2, 110);
    textStyle(NORMAL);
  }

  if (scoreAnimation && scoreAnimationTimer > 0) {
    fill(255);
    textStyle(BOLD);
    textSize(20);
    text(scoreAnimation, width / 2, 145);
    textStyle(NORMAL);
  }
}

/* =========================================
   ANIMATIONS
========================================= */

function updateAnimations() {
  if (affirmationTimer > 0) {
    affirmationTimer--;
  } else {
    currentAffirmation = "";
  }

  if (comboMessageTimer > 0) {
    comboMessageTimer--;
  } else {
    comboMessage = "";
  }

  if (scoreAnimationTimer > 0) {
    scoreAnimationTimer--;
  } else {
    scoreAnimation = "";
  }
}

function showAffirmation() {
  currentAffirmation = random(affirmations);
  affirmationTimer = 120;
}

function showComboMessage(message) {
  comboMessage = message;
  comboMessageTimer = 100;
}

function showScoreAnimation(message) {
  scoreAnimation = message;
  scoreAnimationTimer = 45;
}

/* =========================================
   PAUSE BUTTON
========================================= */

function drawPauseButton() {
  fill(255, 255, 255, 220);
  stroke(80);
  strokeWeight(1);
  rect(340, 52, 48, 30, 7);

  noStroke();
  fill(50);
  textStyle(BOLD);
  textSize(11);
  text("PAUSE", 364, 67);
  textStyle(NORMAL);
}

/* =========================================
   PAUSED SCREEN
========================================= */

function drawPausedScreen() {
  drawGameplayBackground();

  for (let object of fallingObjects) {
    drawFallingObject(object);
  }

  drawCatcher();
  drawHUD();

  fill(0, 0, 0, 170);
  noStroke();
  rect(0, 0, width, height);

  fill(255);
  textStyle(BOLD);
  textSize(35);
  text("PAUSED", width / 2, 125);

  textStyle(NORMAL);
  drawButton(width / 2 - 85, 175, 170, 45, "RESUME");
  drawButton(width / 2 - 85, 235, 170, 45, "RESTART");

  textSize(12);
  text("Press P to resume", width / 2, 315);
}

/* =========================================
   GAME OVER
========================================= */

function drawGameOverScreen() {
  drawGameplayBackground();

  fill(0, 0, 0, 160);
  noStroke();
  rect(0, 0, width, height);

  fill(255);
  textStyle(BOLD);
  textSize(35);
  text("GAME OVER", width / 2, 105);

  textStyle(NORMAL);
  textSize(20);
  text("FINAL SCORE: " + score, width / 2, 165);

  textSize(16);
  text("HIGH SCORE: " + highScore, width / 2, 200);

  drawButton(width / 2 - 85, 245, 170, 45, "PLAY AGAIN");
  drawButton(width / 2 - 85, 305, 170, 40, "HOME");
}

/* =========================================
   BUTTON DRAWING
========================================= */

function drawButton(x, y, w, h, label) {
  fill(255, 220, 90);
  stroke(90, 60, 70);
  strokeWeight(2);
  rect(x, y, w, h, 12);

  noStroke();
  fill(65, 45, 65);
  textStyle(BOLD);
  textSize(15);
  text(label, x + w / 2, y + h / 2);

  textStyle(NORMAL);
}

/* =========================================
   START GAME
========================================= */

function startGame() {
  score = 0;
  lives = STARTING_LIVES;

  remainingTime = GAME_DURATION;
  gameStartTime = 0;

  fallingObjects = [];
  objectSpawnCounter = 0;

  consecutiveCatches = 0;

  currentAffirmation = "";
  affirmationTimer = 0;

  comboMessage = "";
  comboMessageTimer = 0;

  scoreAnimation = "";
  scoreAnimationTimer = 0;

  currentBackground = "day";
  lastBackgroundChange = 0;

  catcher.x = width / 2;
  catcher.y = height - 75;

  draggingCatcher = false;

  loadingStartTime = millis();
  gameState = "loading";
}

/* =========================================
   END GAME
========================================= */

function endGame() {
  gameState = "gameOver";
  draggingCatcher = false;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("berryCatchHighScore", highScore);
  }
}

/* =========================================
   PAUSE / RESUME
========================================= */

function pauseGame() {
  if (gameState === "playing") {
    gameState = "paused";
    draggingCatcher = false;
  }
}

function resumeGame() {
  if (gameState === "paused") {
    gameStartTime = millis() - (GAME_DURATION - remainingTime) * 1000;
    gameState = "playing";
  }
}

/* =========================================
   POINTER BUTTON HANDLING
========================================= */

function handlePointerPress(x, y) {
  // Prevent a touch event and its simulated mouse
  // event from activating the same button twice.

  if (millis() - lastPointerActionTime < 250) {
    return;
  }

  lastPointerActionTime = millis();

  if (gameState === "home") {
    if (insideButton(x, y, 125, 205, 150, 48)) {
      gameState = "characterSelect";
    }
  }

  else if (gameState === "characterSelect") {
    for (let i = 0; i < characterImages.length; i++) {
      let characterX = 50 + i * 100;

      if (
        x >= characterX - 38 &&
        x <= characterX + 38 &&
        y >= 90 &&
        y <= 210
      ) {
        selectedCharacter = i;
        return;
      }
    }

    if (insideButton(x, y, 125, 275, 150, 45)) {
      gameState = "difficultySelect";
    }
  }

  else if (gameState === "difficultySelect") {
    if (insideButton(x, y, 55, 115, 290, 60)) {
      selectedDifficulty = "easy";
    }

    else if (insideButton(x, y, 55, 190, 290, 60)) {
      selectedDifficulty = "medium";
    }

    else if (insideButton(x, y, 55, 265, 290, 60)) {
      selectedDifficulty = "hard";
    }

    else if (insideButton(x, y, 125, 345, 150, 38)) {
      startGame();
    }
  }

  else if (gameState === "playing") {
    if (insideButton(x, y, 340, 52, 48, 30)) {
      pauseGame();
    }
  }

  else if (gameState === "paused") {
    if (insideButton(x, y, 115, 175, 170, 45)) {
      resumeGame();
    }

    else if (insideButton(x, y, 115, 235, 170, 45)) {
      startGame();
    }
  }

  else if (gameState === "gameOver") {
    if (insideButton(x, y, 115, 245, 170, 45)) {
      startGame();
    }

    else if (insideButton(x, y, 115, 305, 170, 40)) {
      gameState = "home";
    }
  }
}

/* =========================================
   BUTTON HITBOX
========================================= */

function insideButton(px, py, x, y, w, h) {
  return (
    px >= x &&
    px <= x + w &&
    py >= y &&
    py <= y + h
  );
}

/* =========================================
   DESKTOP MOUSE
========================================= */

function mousePressed() {
  if (gameState === "playing") {
    handlePointerPress(mouseX, mouseY);
    return false;
  }

  handlePointerPress(mouseX, mouseY);
  return false;
}

/* =========================================
   MOBILE FINGER DRAG
========================================= */

function touchStarted() {
  if (gameState === "playing") {
    let x = touchX;
    let y = touchY;

    // Allow the pause button to be tapped.
    if (insideButton(x, y, 340, 52, 48, 30)) {
      handlePointerPress(x, y);
      draggingCatcher = false;
      return false;
    }

    // Start dragging the character from anywhere
    // on the canvas except the pause button.
    draggingCatcher = true;

    catcher.x = constrain(
      x,
      catcher.width / 2,
      width - catcher.width / 2
    );

    return false;
  }

  // Handle menu buttons on mobile.
  handlePointerPress(touchX, touchY);
  return false;
}

function touchMoved() {
  if (gameState === "playing" && draggingCatcher) {
    catcher.x = constrain(
      touchX,
      catcher.width / 2,
      width - catcher.width / 2
    );

    return false;
  }

  return false;
}

function touchEnded() {
  draggingCatcher = false;
  return false;
}

/* =========================================
   KEYBOARD CONTROLS
========================================= */

function keyPressed() {
  if (key === "p" || key === "P") {
    if (gameState === "playing") {
      pauseGame();
    }

    else if (gameState === "paused") {
      resumeGame();
    }
  }

  return false;
}
