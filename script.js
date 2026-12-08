
/* DIFFICULTY SELECTION SCREEN */
function drawDifficultySelectScreen() {
  fill(255, 245, 250);
  noStroke();
  rect(25, 20, 350, 365, 20);

  fill("#d93670");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(27);
  textAlign(CENTER, CENTER);
  text("Choose Your Difficulty", width / 2, 65);

  let difficulties = [
    {
      name: "EASY",
      description: "Slower strawberries",
      y: 115,
      color: "#86bd91"
    },
    {
      name: "MEDIUM",
      description: "Moderate speed",
      y: 190,
      color: "#e9a45f"
    },
    {
      name: "HARD",
      description: "Faster strawberries",
      y: 265,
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
    rect(65, difficulty.y, 270, 60, 12);

    noStroke();

    // Difficulty name
    fill("white");
    textFont("Fredoka");
    textStyle(BOLD);
    textSize(19);
    textAlign(CENTER, CENTER);
    text(difficulty.name, width / 2, difficulty.y + 17);

    // Difficulty description
    fill("white");
    textFont("Quicksand");
    textStyle(NORMAL);
    textSize(12);
    text(
      difficulty.description,
      width / 2,
      difficulty.y + 37
    );

    // Selected indicator
    if (isSelected) {
      fill("white");
      textFont("Fredoka");
      textStyle(BOLD);
      textSize(10);
      text(
        "✓ SELECTED",
        width / 2,
        difficulty.y + 52
      );
    }
  }

  // PLAY BUTTON
  noStroke();
  fill("#e85d8c");
  rect(115, 345, 170, 38, 12);

  fill("white");
  textFont("Fredoka");
  textStyle(BOLD);
  textSize(18);
  textAlign(CENTER, CENTER);
  text("PLAY", width / 2, 364);
}
