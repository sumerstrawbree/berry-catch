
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

// Day-to-night transition
let nightTransitionStart = null;
let nightTransitionDuration = 1800;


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
    h: 40
  };

  rottenStrawberry = {
    x: 300,
    y: -200,
    w: 45,
    h: 45
  };

  resetFreshStrawberry();
  resetRottenStrawberry();
}


/* DRAW */
function draw() {
  imageMode(CORNER);

  // Gameplay background
  if (gameState === "playing") {

    if (score >= 30) {

      // Start the transition once, when the score reaches 30.
      if (nightTransitionStart === null) {
        nightTransitionStart = millis();
      }

      let elapsed = millis() - nightTransitionStart;

      let transitionProgress = constrain(
        elapsed / nightTransitionDuration,
        0,
        1
      );

      let nightAlpha = transitionProgress * 255;

      // Draw daytime background first.
      if (dayBackgroundImg) {
        image(dayBackgroundImg, 0, 0, width, height);
      } else {
        background(255, 240, 246);
      }

      // Gradually fade in nighttime background.
      if (nightBackgroundImg) {
        tint(255, nightAlpha);
        image(nightBackgroundImg, 0, 0, width, height);
        noTint();
      }

    } else {

      // Keep daytime background before 30 points.
      if (dayBackgroundImg) {
        image(dayBackgroundImg, 0, 0, width, height);
      } else {
        background(255, 240, 246);
      }
    }

  } else {

    // All other screens keep their original background.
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

  } else if (gameState === "gameover") {
    drawGameOverScreen();
  }
}


/* HOME SCREEN */
function drawStartScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(15, 65, 370, 265, 20);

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
  text("Catch the strawberries!", width / 2, 245);
  text("Avoid the rotten ones!", width / 2, 267);

  fill("#e85d8c");
  rect(115, 290, 170, 43, 15);

  textFont("Fredoka");
  textStyle(BOLD);
  textSize(19);
  fill("white");
  text("START GAME", width / 2, 312);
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
  rect(25, 35, 350, 330, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(30);
  text("Choose Difficulty", width / 2, 85);

  textFont("Quicksand");
  textStyle(NORMAL);
  textSize(14);
  fill("#754b5c");
  text("How challenging should your game be?", width / 2, 115);

  let difficulties = [
    {
      name: "EASY",
      description: "Slower falling strawberries",
      y: 150,
      color: "#86bd91"
    },
    {
      name: "MEDIUM",
      description: "A balanced challenge",
      y: 215,
      color: "#e9a45f"
    },
    {
      name: "HARD",
      description: "Faster falling strawberries",
      y: 280,
      color: "#e5788e"
    }
  ];

  for (let i = 0; i < difficulties.length; i++) {
    let difficulty = difficulties[i];

    if (selectedDifficulty === difficulty.name.toLowerCase()) {
      stroke("#d93670");
      strokeWeight(3);
    } else {
      noStroke();
    }

    fill(difficulty.color);
    rect(65, difficulty.y, 270, 52, 12);

    // Difficulty name
    noStroke();
    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(18);
    text(difficulty.name, width / 2, difficulty.y + 17);

    // Difficulty description
    textFont("Quicksand");
    textStyle(NORMAL);
    textSize(11);
    text(difficulty.description, width / 2, difficulty.y + 37);

    // Selected label stays INSIDE the card.
    if (selectedDifficulty === difficulty.name.toLowerCase()) {
      fill("#754b5c");
      textFont("Fredoka");
      textStyle(BOLD);
      textSize(9);
      textAlign(RIGHT, CENTER);
      text("SELECTED", 322, difficulty.y + 12);
      textAlign(CENTER, CENTER);
    }
  }

  noStroke();
  fill("#e85d8c");
  rect(115, 340, 170, 35, 12);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(17);
  text("PLAY", width / 2, 357);
}


/* APPLY DIFFICULTY */
function applyDifficulty() {
  if (selectedDifficulty === "easy") {
    // Restored to the original speed.
    strawberrySpeed = 3;
    rottenSpeed = 3;

  } else if (selectedDifficulty === "medium") {
    strawberrySpeed = 3;
    rottenSpeed = 3;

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

  // White countdown timer
  textFont("Quicksand");
  textStyle(BOLD);
  textSize(20);
  fill("white");

  if (countdown > 0) {
    text(countdown, width / 2, 145);
  }

  if (elapsed >= preparationDuration) {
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


/* MAIN GAME */
function playGame() {
  moveCatcher();

  fallingObject.y += strawberrySpeed;
  rottenStrawberry.y += rottenSpeed;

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

  // Catch fresh strawberry
  if (isColliding(catcher, fallingObject)) {
    score++;

    plusOne = true;
    plusOneX = fallingObject.x;
    plusOneY = fallingObject.y;
    animationStartTime = millis();

    resetFreshStrawberry();

    if (score > 0 && score % 5 === 0) {
      affirmation = random([
        "You're doing amazing!",
        "Keep shining!",
        "You've got this!",
        "You are berry special!",
        "Believe in yourself!",
        "Keep growing!"
      ]);
    }
  }

  // Catch rotten strawberry
  if (isColliding(catcher, rottenStrawberry)) {
    loseLife(rottenStrawberry.x, rottenStrawberry.y);
    resetRottenStrawberry();
  }

  // Miss fresh strawberry
  if (fallingObject.y - fallingObject.h / 2 > height) {
    loseLife(fallingObject.x, height - 15);
    resetFreshStrawberry();
  }

  // Missed rotten strawberries do not cost a life
  if (rottenStrawberry.y - rottenStrawberry.h / 2 > height) {
    resetRottenStrawberry();
  }

  drawScoreboard();
  drawAnimations();

  // White affirmations
  if (affirmation !== "") {
    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(16);
    text(affirmation, width / 2, 65);
  }

  if (lives <= 0) {
    gameState = "gameover";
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


/* STRAWBERRY SPAWNING WITH DISTANCE CHECK */
function getSeparatedX(otherX) {
  let newX;
  let attempts = 0;

  do {
    newX = random(30, width - 30);
    attempts++;
  } while (
    abs(newX - otherX) < minimumBerryDistance &&
    attempts < 100
  );

  return newX;
}


function resetFreshStrawberry() {
  fallingObject.x = getSeparatedX(rottenStrawberry.x);
  fallingObject.y = -40;
}


function resetRottenStrawberry() {
  rottenStrawberry.x = getSeparatedX(fallingObject.x);
  rottenStrawberry.y = random(-300, -100);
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
  rect(8, 8, 115, 45, 10);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(16);
  textAlign(LEFT, CENTER);

  text("Score: " + score, 17, 22);
  text("Lives: " + lives, 17, 41);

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
  rect(35, 55, 330, 300, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(35);
  text("Game Over!", width / 2, 105);

  textFont("Quicksand");
  textStyle(BOLD);
  textSize(21);
  fill("#754b5c");
  text("Final Score: " + score, width / 2, 155);

  textSize(16);
  text("You used all your lives!", width / 2, 185);

  fill("#e85d8c");
  rect(105, 215, 190, 42, 15);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  text("TRY AGAIN", width / 2, 236);

  fill("#c77b9b");
  rect(75, 275, 250, 42, 15);

  fill("white");
  textSize(17);
  text("CHANGE CHARACTER", width / 2, 296);
}


/* MOUSE CONTROLS */
function mousePressed() {

  // Home screen
  if (gameState === "start") {
    if (
      mouseX > 115 &&
      mouseX < 285 &&
      mouseY > 290 &&
      mouseY < 333
    ) {
      gameState = "characterSelect";
    }
  }

  // Character selection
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

  // Difficulty selection
  else if (gameState === "difficultySelect") {
    if (mouseX > 65 && mouseX < 335) {

      if (mouseY > 150 && mouseY < 202) {
        selectedDifficulty = "easy";

      } else if (mouseY > 215 && mouseY < 267) {
        selectedDifficulty = "medium";

      } else if (mouseY > 280 && mouseY < 332) {
        selectedDifficulty = "hard";
      }
    }

    if (
      mouseX > 115 &&
      mouseX < 285 &&
      mouseY > 340 &&
      mouseY < 375
    ) {
      startGame();
    }
  }

  // Game over buttons
  else if (gameState === "gameover") {

    if (
      mouseX > 105 &&
      mouseX < 295 &&
      mouseY > 215 &&
      mouseY < 257
    ) {
      restartGame();

    } else if (
      mouseX > 75 &&
      mouseX < 325 &&
      mouseY > 275 &&
      mouseY < 317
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

  // Reset the night transition for every new game.
  nightTransitionStart = null;

  applyDifficulty();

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
