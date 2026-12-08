
/* VARIABLES */
let backgroundImg;
let dayBackgroundImg;
let nightBackgroundImg;
let fallingObjectImg;
let rottenStrawberryImg;

let characterImages = [];

let characterNames = [
  "Mastermind Statements",
  "Sumer Strawbree",
  "EJJ",
  "Hamster Buddy"
];

let characterFiles = [
  "BUG.png",
  "SumerStrawbree.png",
  "EJJ.png",
  "HamsterBuddy.png"
];

let selectedCharacter = 1;
let selectedDifficulty = "medium";

let catcher;
let fallingObject;
let rottenStrawberry;

let score = 0;
let lives = 5;

// HIGH SCORE VARIABLES
let highScore = 0;
let highScoreStorageKey = "berryCatchHighScore";

// COMBO VARIABLES
let comboStreak = 0;
let comboBonus = false;
let comboBonusStartTime = 0;
let comboBonusX = 0;
let comboBonusY = 0;

let gameState = "start";

let loadingStartTime;
let preparationStartTime;

let loadingDuration = 3000;
let preparationDuration = 3000;

let strawberrySpeed = 3;
let rottenSpeed = 3;

let plusOne = false;
let minusOne = false;

let plusOneX = 0;
let plusOneY = 0;
let minusOneX = 0;
let minusOneY = 0;

let animationStartTime = 0;
let affirmation = "";

let minimumBerryDistance = 110;

// RANDOM SPAWNING VARIABLES
let lastFreshX = null;
let lastRottenX = null;

// PAUSE VARIABLES
let pauseStartTime = 0;

// TIMER VARIABLES
let gameTimeLimit = 90;
let remainingTime = 90;
let timerLastUpdate = 0;
let gameOverReason = "lives";

// DAY/NIGHT TRANSITION VARIABLES
let currentBackgroundMode = "day";
let targetBackgroundMode = "day";
let backgroundTransitionStart = 0;
let backgroundTransitionDuration = 2000;
let backgroundTransitioning = false;


/* PRELOAD */
function preload() {
  backgroundImg = loadImage("assets/background.png");

  dayBackgroundImg = loadImage("assets/Day.png");
  nightBackgroundImg = loadImage("assets/Night.png");

  fallingObjectImg = loadImage("assets/Strawberry.png");
  rottenStrawberryImg = loadImage("assets/Rottenstrawberry.png");

  for (let i = 0; i < characterFiles.length; i++) {
    characterImages[i] = loadImage("assets/" + characterFiles[i]);
  }
}


/* SETUP */
function setup() {
  createCanvas(400, 400);

  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  loadHighScore();

  catcher = {
    x: width / 2,
    y: height - 65,
    w: 100,
    h: 120,
    speed: 3
  };

  fallingObject = {
    x: 100,
    y: -40,
    w: 40,
    h: 40,
    speed: 3
  };

  rottenStrawberry = {
    x: 300,
    y: -200,
    w: 45,
    h: 45,
    speed: 3
  };

  resetFreshStrawberry();
  resetRottenStrawberry();
}


/* HIGH SCORE SYSTEM */
function loadHighScore() {
  try {
    let savedScore = localStorage.getItem(highScoreStorageKey);

    if (savedScore !== null) {
      highScore = Number(savedScore) || 0;
    }
  } catch (error) {
    highScore = 0;
  }
}


function updateHighScore() {
  if (score > highScore) {
    highScore = score;

    try {
      localStorage.setItem(
        highScoreStorageKey,
        highScore.toString()
      );
    } catch (error) {
      // The game can still run if browser storage is unavailable.
    }
  }
}


/* ADD POINTS */
function addPoints(points) {
  score += points;
  updateHighScore();
}


/* DRAW */
function draw() {
  imageMode(CORNER);

  if (gameState === "playing") {
    updateBackgroundTransition();
    drawGameplayBackground();

  } else if (gameState === "paused") {
    if (backgroundImg) {
      image(backgroundImg, 0, 0, width, height);
    } else {
      background(255, 240, 246);
    }

  } else {
    if (backgroundImg) {
      image(backgroundImg, 0, 0, width, height);
    } else {
      background(255, 240, 246);
    }
  }

  imageMode(CENTER);

  if (gameState === "start") {
    drawStartScreen();

  } else if (gameState === "characterSelect") {
    drawCharacterSelectScreen();

  } else if (gameState === "difficultySelect") {
    drawDifficultySelectScreen();

  } else if (gameState === "loading") {
    drawLoadingScreen();

  } else if (gameState === "preparation") {
    drawPreparationScreen();

  } else if (gameState === "playing") {
    playGame();

  } else if (gameState === "paused") {
    drawPauseScreen();

  } else if (gameState === "gameover") {
    drawGameOverScreen();
  }
}


/* DAY/NIGHT BACKGROUND SYSTEM */
function updateBackgroundTransition() {
  let cycle = floor(score / 30);
  let desiredBackground = cycle % 2 === 0 ? "day" : "night";

  if (
    desiredBackground !== targetBackgroundMode &&
    !backgroundTransitioning
  ) {
    targetBackgroundMode = desiredBackground;
    backgroundTransitionStart = millis();
    backgroundTransitioning = true;
  }

  if (backgroundTransitioning) {
    let elapsed = millis() - backgroundTransitionStart;

    if (elapsed >= backgroundTransitionDuration) {
      currentBackgroundMode = targetBackgroundMode;
      backgroundTransitioning = false;
    }
  }
}


function drawGameplayBackground() {
  let currentImage =
    currentBackgroundMode === "day"
      ? dayBackgroundImg
      : nightBackgroundImg;

  let targetImage =
    targetBackgroundMode === "day"
      ? dayBackgroundImg
      : nightBackgroundImg;

  if (currentImage) {
    tint(255, 255);
    image(currentImage, 0, 0, width, height);
  }

  if (backgroundTransitioning) {
    let elapsed = millis() - backgroundTransitionStart;

    let progress = constrain(
      elapsed / backgroundTransitionDuration,
      0,
      1
    );

    let smoothProgress = progress * progress * (3 - 2 * progress);

    if (targetImage) {
      tint(255, smoothProgress * 255);
      image(targetImage, 0, 0, width, height);
      noTint();
    }
  }

  noTint();
}


/* HOME SCREEN */
function drawStartScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(15, 65, 370, 285, 20);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  fill("#d93670");
  text("Sumer Strawbree", width / 2, 145);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(27);
  fill("#9e5270");
  text("Berry Catch", width / 2, 190);

  textSize(14);
  fill("#754b5c");
  text("Catch the strawberries!", width / 2, 235);
  text("Avoid the rotten ones!", width / 2, 257);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(16);
  fill("#d93670");
  text("PERSONAL BEST: " + highScore, width / 2, 282);

  fill("#e85d8c");
  rect(115, 305, 170, 43, 15);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  fill("white");
  text("START GAME", width / 2, 327);
}


/* CHARACTER SELECTION SCREEN */
function drawCharacterSelectScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(8, 15, 384, 370, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(27);
  text("Choose Your Character", width / 2, 52);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(13);
  fill("#754b5c");
  text("Select your berry-catching buddy!", width / 2, 79);

  let cardWidth = 87;
  let cardHeight = 195;
  let cardY = 105;

  for (let i = 0; i < characterImages.length; i++) {
    let cardX = 8 + i * 96;

    if (selectedCharacter === i) {
      stroke("#e85d8c");
      strokeWeight(3);
      fill("#ffe0eb");
    } else {
      stroke("#f3b5ca");
      strokeWeight(1);
      fill("#fffafd");
    }

    rect(cardX, cardY, cardWidth, cardHeight, 12);

    if (characterImages[i]) {
      image(
        characterImages[i],
        cardX + cardWidth / 2,
        cardY + 73,
        75,
        90
      );
    }

    noStroke();
    fill("#754b5c");
    textFont("Quicksand");
    textStyle(BOLD);
    textSize(11);

    if (i === 0) {
      text("Mastermind", cardX + cardWidth / 2, cardY + 140);
      text("Statements", cardX + cardWidth / 2, cardY + 154);

    } else if (i === 1) {
      text("Sumer", cardX + cardWidth / 2, cardY + 140);
      text("Strawbree", cardX + cardWidth / 2, cardY + 154);

    } else if (i === 2) {
      text("EJJ", cardX + cardWidth / 2, cardY + 147);

    } else if (i === 3) {
      text("Hamster", cardX + cardWidth / 2, cardY + 140);
      text("Buddy", cardX + cardWidth / 2, cardY + 154);
    }

    if (selectedCharacter === i) {
      fill("#d93670");
      textFont("Fredoka");
      textSize(12);
      text("SELECTED", cardX + cardWidth / 2, cardY + 179);
    }
  }

  noStroke();
  fill("#e85d8c");
  rect(115, 325, 170, 43, 15);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  text("NEXT", width / 2, 347);
}


/* DIFFICULTY SELECTION SCREEN */
function drawDifficultySelectScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(25, 25, 350, 355, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(29);
  text("Choose Difficulty", width / 2, 70);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(13);
  fill("#754b5c");
  text("How challenging should your game be?", width / 2, 98);

  let difficulties = [
    {
      name: "EASY",
      description: "Original falling speed",
      y: 125,
      color: "#86bd91"
    },
    {
      name: "MEDIUM",
      description: "A balanced challenge",
      y: 190,
      color: "#e9a45f"
    },
    {
      name: "HARD",
      description: "Faster falling strawberries",
      y: 255,
      color: "#e5788e"
    }
  ];

  for (let i = 0; i < difficulties.length; i++) {
    let difficulty = difficulties[i];
    let isSelected =
      selectedDifficulty === difficulty.name.toLowerCase();

    if (isSelected) {
      stroke("#d93670");
      strokeWeight(3);
    } else {
      stroke("#f3b5ca");
      strokeWeight(1);
    }

    fill(difficulty.color);
    rect(65, difficulty.y, 270, 58, 12);

    noStroke();

    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(17);
    text(difficulty.name, width / 2, difficulty.y + 14);

    textFont("Quicksand");
    textStyle(NORMAL);
    textSize(11);
    text(difficulty.description, width / 2, difficulty.y + 33);

    if (isSelected) {
      fill("white");
      textFont("Fredoka");
      textStyle(BOLD);
      textSize(9);
      text("✓ SELECTED", width / 2, difficulty.y + 49);
    }
  }

  noStroke();
  fill("#e85d8c");
  rect(115, 335, 170, 38, 12);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  text("PLAY", width / 2, 354);
}


/* APPLY DIFFICULTY */
function applyDifficulty() {
  if (selectedDifficulty === "easy") {
    strawberrySpeed = 3;
    rottenSpeed = 3;

  } else if (selectedDifficulty === "medium") {
    strawberrySpeed = 4;
    rottenSpeed = 4;

  } else if (selectedDifficulty === "hard") {
    strawberrySpeed = 5;
    rottenSpeed = 5;
  }
}


/* LOADING SCREEN */
function drawLoadingScreen() {
  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(30);
  text("Getting Berry Ready...", width / 2, 175);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(17);
  fill("#754b5c");
  text("Loading your game!", width / 2, 215);

  let elapsed = millis() - loadingStartTime;
  let progress = constrain(elapsed / loadingDuration, 0, 1);

  noFill();
  stroke("#e9a5bc");
  strokeWeight(10);
  rect(85, 260, 230, 12, 10);

  noStroke();
  fill("#e85d8c");
  rect(85, 260, 230 * progress, 12, 10);

  if (elapsed >= loadingDuration) {
    gameState = "preparation";
    preparationStartTime = millis();
  }
}


/* PREPARATION SCREEN */
function drawPreparationScreen() {
  moveCatcher();
  drawCatcher();

  let elapsed = millis() - preparationStartTime;
  let countdown = ceil((preparationDuration - elapsed) / 1000);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(27);
  text("Get Ready!", width / 2, 100);

  textFont("Quicksand");
  textStyle(BOLD);
  textSize(20);
  fill("white");

  if (countdown > 0) {
    text(countdown, width / 2, 145);
  }

  if (elapsed >= preparationDuration) {
    remainingTime = gameTimeLimit;
    timerLastUpdate = millis();
    gameState = "playing";
  }
}


/* DRAW SELECTED CHARACTER */
function drawCatcher() {
  let selectedImage = characterImages[selectedCharacter];

  if (selectedImage) {
    image(
      selectedImage,
      catcher.x,
      catcher.y,
      catcher.w,
      catcher.h
    );
  }
}


/* UPDATE GAME TIMER */
function updateGameTimer() {
  let currentTime = millis();
  let elapsed = currentTime - timerLastUpdate;

  timerLastUpdate = currentTime;

  remainingTime -= elapsed / 1000;
  remainingTime = max(0, remainingTime);

  if (remainingTime <= 0) {
    remainingTime = 0;
    gameOverReason = "time";
    gameState = "gameover";
  }
}


/* TIMER DISPLAY */
function drawGameTimer() {
  let displayedTime = ceil(remainingTime);

  let minutes = floor(displayedTime / 60);
  let seconds = displayedTime % 60;

  let formattedTime =
    minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

  fill(255, 245, 250);
  noStroke();
  rect(175, 8, 75, 34, 10);

  if (displayedTime <= 15) {
    fill("#e53950");
  } else {
    fill("#d93670");
  }

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(17);
  text(formattedTime, 212, 25);
}


/* PAUSE BUTTON */
function drawPauseButton() {
  fill("#c77b9b");
  noStroke();
  rect(320, 8, 72, 34, 10);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(14);
  text("PAUSE", 356, 25);
}


/* MAIN GAME */
function playGame() {
  updateGameTimer();

  if (gameState !== "playing") {
    return;
  }

  moveCatcher();

  // Each strawberry uses its own randomized falling speed.
  fallingObject.y += fallingObject.speed;
  rottenStrawberry.y += rottenStrawberry.speed;

  drawCatcher();

  if (fallingObjectImg) {
    image(
      fallingObjectImg,
      fallingObject.x,
      fallingObject.y,
      fallingObject.w,
      fallingObject.h
    );
  }

  if (rottenStrawberryImg) {
    image(
      rottenStrawberryImg,
      rottenStrawberry.x,
      rottenStrawberry.y,
      rottenStrawberry.w,
      rottenStrawberry.h
    );
  }

  // CATCH FRESH STRAWBERRY
  if (isColliding(catcher, fallingObject)) {
    addPoints(1);

    comboStreak++;

    plusOne = true;
    plusOneX = fallingObject.x;
    plusOneY = fallingObject.y;
    animationStartTime = millis();

    if (comboStreak % 5 === 0) {
      addPoints(5);

      comboBonus = true;
      comboBonusStartTime = millis();
      comboBonusX = fallingObject.x;
      comboBonusY = fallingObject.y;

      affirmation = random([
        "You're doing amazing!",
        "Keep shining!",
        "You've got this!",
        "You are berry special!",
        "Believe in yourself!",
        "Keep growing!"
      ]);
    }

    resetFreshStrawberry();
  }

  // CATCH ROTTEN STRAWBERRY
  if (isColliding(catcher, rottenStrawberry)) {
    loseLife(rottenStrawberry.x, rottenStrawberry.y);

    comboStreak = 0;

    resetRottenStrawberry();
  }

  // MISS FRESH STRAWBERRY
  if (fallingObject.y - fallingObject.h / 2 > height) {
    loseLife(fallingObject.x, height - 15);

    comboStreak = 0;

    resetFreshStrawberry();
  }

  // MISSING ROTTEN STRAWBERRIES DOES NOT COST A LIFE.
  if (rottenStrawberry.y - rottenStrawberry.h / 2 > height) {
    resetRottenStrawberry();
  }

  drawScoreboard();
  drawAnimations();
  drawComboBonus();

  if (affirmation !== "") {
    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(16);
    text(affirmation, width / 2, 105);
  }

  drawGameTimer();
  drawPauseButton();

  if (lives <= 0) {
    gameOverReason = "lives";
    gameState = "gameover";
  }
}


/* PAUSE MENU */
function drawPauseScreen() {
  fill(70, 30, 50, 150);
  noStroke();
  rect(0, 0, width, height);

  fill(255, 245, 250);
  rect(45, 65, 310, 270, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  text("PAUSED", width / 2, 110);

  fill("#754b5c");
  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(15);
  text("Take a berry break!", width / 2, 150);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  fill("#d93670");
  text("TIME LEFT: " + ceil(remainingTime) + "s", width / 2, 170);

  fill("#e85d8c");
  rect(105, 195, 190, 45, 14);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  text("RESUME", width / 2, 218);

  fill("#c77b9b");
  rect(105, 250, 190, 45, 14);

  fill("white");
  textSize(19);
  text("RESTART", width / 2, 273);

  fill("#754b5c");
  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(12);
  text("Press P to resume", width / 2, 315);
}


/* PAUSE AND RESUME CONTROLS */
function keyPressed() {
  if (key === "p" || key === "P") {
    if (gameState === "playing") {
      pauseGame();

    } else if (gameState === "paused") {
      resumeGame();
    }
  }
}


function pauseGame() {
  if (gameState !== "playing") {
    return;
  }

  pauseStartTime = millis();
  gameState = "paused";
}


function resumeGame() {
  if (gameState !== "paused") {
    return;
  }

  let pausedDuration = millis() - pauseStartTime;

  if (backgroundTransitioning) {
    backgroundTransitionStart += pausedDuration;
  }

  animationStartTime += pausedDuration;
  comboBonusStartTime += pausedDuration;

  timerLastUpdate = millis();

  gameState = "playing";
}


/* COMBO BONUS ANIMATION */
function drawComboBonus() {
  let elapsed = millis() - comboBonusStartTime;

  if (comboBonus && elapsed < 1100) {
    fill("#ffd700");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(22);

    text(
      "+5 COMBO BONUS!",
      comboBonusX,
      comboBonusY - elapsed / 25
    );

  } else {
    comboBonus = false;
  }
}


/* PLAYER MOVEMENT */
function moveCatcher() {
  if (keyIsDown(LEFT_ARROW)) {
    catcher.x -= catcher.speed;
  }

  if (keyIsDown(RIGHT_ARROW)) {
    catcher.x += catcher.speed;
  }

  catcher.x = constrain(
    catcher.x,
    catcher.w / 2,
    width - catcher.w / 2
  );
}


/* COLLISION DETECTION */
function isColliding(character, berry) {
  let characterLeft = character.x - character.w / 2;
  let characterRight = character.x + character.w / 2;
  let characterTop = character.y - character.h / 2;
  let characterBottom = character.y + character.h / 2;

  let berryLeft = berry.x - berry.w / 2;
  let berryRight = berry.x + berry.w / 2;
  let berryTop = berry.y - berry.h / 2;
  let berryBottom = berry.y + berry.h / 2;

  return (
    characterLeft < berryRight &&
    characterRight > berryLeft &&
    characterTop < berryBottom &&
    characterBottom > berryTop
  );
}


/* RANDOMIZED STRAWBERRY POSITION */
function getSeparatedX(otherX, previousX) {
  let newX;
  let attempts = 0;

  do {
    newX = random(30, width - 30);
    attempts++;

  } while (
    (
      abs(newX - otherX) < minimumBerryDistance ||
      (
        previousX !== null &&
        abs(newX - previousX) < 70
      )
    ) &&
    attempts < 100
  );

  return newX;
}


/* RESET FRESH STRAWBERRY */
function resetFreshStrawberry() {
  let previousX = lastFreshX;

  lastFreshX = fallingObject.x;

  fallingObject.x = getSeparatedX(
    rottenStrawberry.x,
    previousX
  );

  // Random starting height.
  fallingObject.y = -random(60, 260);

  // Randomize speed for each new strawberry.
  fallingObject.speed = random(
    strawberrySpeed * 0.80,
    strawberrySpeed * 1.25
  );
}


/* RESET ROTTEN STRAWBERRY */
function resetRottenStrawberry() {
  let previousX = lastRottenX;

  lastRottenX = rottenStrawberry.x;

  rottenStrawberry.x = getSeparatedX(
    fallingObject.x,
    previousX
  );

  // Rotten strawberries use a different spawn-height range.
  rottenStrawberry.y = -random(180, 500);

  // Randomize speed independently from fresh strawberries.
  rottenStrawberry.speed = random(
    rottenSpeed * 0.80,
    rottenSpeed * 1.25
  );
}


/* LIFE SYSTEM */
function loseLife(x, y) {
  lives--;

  minusOne = true;
  minusOneX = x;
  minusOneY = y;

  animationStartTime = millis();
}


/* SCOREBOARD */
function drawScoreboard() {
  fill("white");
  noStroke();
  rect(8, 8, 145, 68, 10);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(14);
  textAlign(LEFT, CENTER);

  text("Score: " + score, 17, 22);
  text("Lives: " + lives, 17, 41);

  let comboProgress = comboStreak % 5;
  let catchesUntilBonus = 5 - comboProgress;

  textSize(12);

  if (comboStreak > 0) {
    text(
      "Combo: " + comboStreak + " | Next bonus: " + catchesUntilBonus,
      17,
      61
    );
  } else {
    text("Combo: 0 | Next bonus: 5", 17, 61);
  }

  textAlign(CENTER, CENTER);
}


/* +1 AND -1 ANIMATIONS */
function drawAnimations() {
  let elapsed = millis() - animationStartTime;

  if (plusOne && elapsed < 900) {
    fill("#35a85b");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(24);
    text("+1", plusOneX, plusOneY - elapsed / 30);

  } else {
    plusOne = false;
  }

  if (minusOne && elapsed < 900) {
    fill("#e53950");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(24);
    text("-1", minusOneX, minusOneY - elapsed / 30);

  } else {
    minusOne = false;
  }
}


/* GAME OVER SCREEN */
function drawGameOverScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(35, 45, 330, 315, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  text("Game Over!", width / 2, 88);

  textFont("Quicksand");
  textStyle(BOLD);
  textSize(21);
  fill("#754b5c");
  text("Final Score: " + score, width / 2, 137);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  fill("#d93670");
  text("PERSONAL BEST: " + highScore, width / 2, 175);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(15);
  fill("#754b5c");

  if (gameOverReason === "time") {
    text("Time's up!", width / 2, 205);
  } else {
    text("You used all your lives!", width / 2, 205);
  }

  fill("#e85d8c");
  rect(105, 230, 190, 42, 15);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  text("TRY AGAIN", width / 2, 251);

  fill("#c77b9b");
  rect(75, 285, 250, 42, 15);

  fill("white");
  textSize(17);
  text("CHANGE CHARACTER", width / 2, 306);
}


/* MOUSE CONTROLS */
function mousePressed() {
  // HOME SCREEN
  if (gameState === "start") {
    if (
      mouseX > 115 &&
      mouseX < 285 &&
      mouseY > 305 &&
      mouseY < 348
    ) {
      gameState = "characterSelect";
    }
  }

  // CHARACTER SELECTION
  else if (gameState === "characterSelect") {
    let cardY = 105;

    for (let i = 0; i < characterImages.length; i++) {
      let cardX = 8 + i * 96;

      if (
        mouseX > cardX &&
        mouseX < cardX + 87 &&
        mouseY > cardY &&
        mouseY < cardY + 195
      ) {
        selectedCharacter = i;
      }
    }

    if (
      mouseX > 115 &&
      mouseX < 285 &&
      mouseY > 325 &&
      mouseY < 368
    ) {
      gameState = "difficultySelect";
    }
  }

  // DIFFICULTY SELECTION
  else if (gameState === "difficultySelect") {
    if (mouseX > 65 && mouseX < 335) {
      if (mouseY > 125 && mouseY < 183) {
        selectedDifficulty = "easy";

      } else if (mouseY > 190 && mouseY < 248) {
        selectedDifficulty = "medium";

      } else if (mouseY > 255 && mouseY < 313) {
        selectedDifficulty = "hard";
      }
    }

    if (
      mouseX > 115 &&
      mouseX < 285 &&
      mouseY > 335 &&
      mouseY < 373
    ) {
      startGame();
    }
  }

  // GAMEPLAY PAUSE BUTTON
  else if (gameState === "playing") {
    if (
      mouseX > 320 &&
      mouseX < 392 &&
      mouseY > 8 &&
      mouseY < 42
    ) {
      pauseGame();
    }
  }

  // PAUSE MENU BUTTONS
  else if (gameState === "paused") {
    if (
      mouseX > 105 &&
      mouseX < 295 &&
      mouseY > 195 &&
      mouseY < 240
    ) {
      resumeGame();
    }

    else if (
      mouseX > 105 &&
      mouseX < 295 &&
      mouseY > 250 &&
      mouseY < 295
    ) {
      restartGame();
    }
  }

  // GAME OVER BUTTONS
  else if (gameState === "gameover") {
    if (
      mouseX > 105 &&
      mouseX < 295 &&
      mouseY > 230 &&
      mouseY < 272
    ) {
      restartGame();

    } else if (
      mouseX > 75 &&
      mouseX < 325 &&
      mouseY > 285 &&
      mouseY < 327
    ) {
      gameState = "characterSelect";
    }
  }
}


/* START GAME */
function startGame() {
  score = 0;
  lives = 5;
  affirmation = "";

  plusOne = false;
  minusOne = false;
  comboBonus = false;

  comboStreak = 0;

  remainingTime = gameTimeLimit;
  timerLastUpdate = 0;

  gameOverReason = "lives";

  applyDifficulty();

  currentBackgroundMode = "day";
  targetBackgroundMode = "day";
  backgroundTransitioning = false;

  // Clear previous spawn positions for a fresh round.
  lastFreshX = null;
  lastRottenX = null;

  resetFreshStrawberry();
  resetRottenStrawberry();

  catcher.x = width / 2;

  gameState = "loading";
  loadingStartTime = millis();
}


/* RESTART GAME */
function restartGame() {
  startGame();
}
