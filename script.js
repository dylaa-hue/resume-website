function showTime() {
  var now = new Date();
  var timeBox = document.getElementById('demoTime');
  var dateBox = document.getElementById('demoDate');

  if (timeBox) { timeBox.textContent = now.toLocaleTimeString('en-MY', { hour12: false }); }
  if (dateBox) {
    dateBox.textContent = now.toLocaleDateString('ms-MY', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }
}
showTime();
setInterval(showTime, 1000);

function GoToPage(pageUrl) {
  window.location.href = pageUrl;
}

var currentFile = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.menu-btn[data-page]').forEach(function (btn) {
  if (btn.getAttribute('data-page') === currentFile) {
    btn.classList.add('active');
  }
});

document.querySelectorAll('img').forEach(function (img) {
  img.addEventListener('error', function () {
    img.style.display = 'none';
  });
});

//DARK MODE
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  var btn = document.getElementById('themeBtn');
  if (btn) { btn.textContent = dark ? '☀︎' : '☾'; }
}

function toggleTheme() {
  var dark = !document.body.classList.contains('dark');
  setTheme(dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

setTheme(localStorage.getItem('theme') === 'dark');

//GAME
var canvas = document.getElementById("gameCanvas");
var ctx = canvas ? canvas.getContext("2d") : null;

var score = 0;
var timeLeft = 30;
var gameTimer = null;
var gameLoopId = null;
var isPlaying = false;

//Tom
var tom = {
  x: 50,
  y: 50,
  radius: 20,
  speed: 4.5,
  dx: 0,
  dy: 0
};

//Jerry
var jerry = {
  x: 400,
  y: 280,
  radius: 14,
  speed: 2.8,
  dx: 2,
  dy: 2,
  changeTimer: 0
};

//Cheese slices
var cheese = {
  x: 250,
  y: 180,
  radius: 10,
  active: true
};

window.addEventListener("keydown", function (e) {
  if (!isPlaying) return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") setPlayerDir(0, -1);
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") setPlayerDir(0, 1);
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setPlayerDir(-1, 0);
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setPlayerDir(1, 0);
});

function setPlayerDir(xDir, yDir) {
  tom.dx = xDir * tom.speed;
  tom.dy = yDir * tom.speed;
}

//TOM 2D
function drawTom(x, y, r) {
  if (!ctx) return;
  
  ctx.fillStyle = "#4a5d6e";
  ctx.beginPath();
  ctx.moveTo(x - r + 4, y - r + 4);
  ctx.lineTo(x - r - 4, y - r - 12);
  ctx.lineTo(x - 2, y - r + 2);
  ctx.fill();
  
  ctx.beginPath();
  ctx.moveTo(x + r - 4, y - r + 4);
  ctx.lineTo(x + r + 4, y - r - 12);
  ctx.lineTo(x + 2, y - r + 2);
  ctx.fill();
  
  ctx.fillStyle = "#f5a3b7";
  ctx.beginPath();
  ctx.moveTo(x - r + 5, y - r + 3);
  ctx.lineTo(x - r - 1, y - r - 8);
  ctx.lineTo(x - 3, y - r + 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + r - 5, y - r + 3);
  ctx.lineTo(x + r + 1, y - r - 8);
  ctx.lineTo(x + 3, y - r + 2);
  ctx.fill();
  
  ctx.fillStyle = "#607d8b";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#37474f";
  ctx.stroke();
  
  ctx.fillStyle = "#ffd54f";
  ctx.beginPath();
  ctx.ellipse(x - 7, y - 4, 4, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 7, y - 4, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.rect(x - 8, y - 8, 2, 8);
  ctx.rect(x + 6, y - 8, 2, 8);
  ctx.fill();
  
  ctx.fillStyle = "#e91e63";
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.lineTo(x - 4, y - 2);
  ctx.lineTo(x + 4, y - 2);
  ctx.fill();
  
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 8, y); ctx.lineTo(x - 22, y - 3);
  ctx.moveTo(x - 8, y + 4); ctx.lineTo(x - 22, y + 4);
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 22, y - 3);
  ctx.moveTo(x + 8, y + 4); ctx.lineTo(x + 22, y + 4);
  ctx.stroke();
}

//JERRY 2D
function drawJerry(x, y, r) {
  if (!ctx) return;
  
  ctx.strokeStyle = "#d7ccc8";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y + r - 2);
  ctx.quadraticCurveTo(x + 18, y + r + 10, x + 24, y + r);
  ctx.stroke();
  
  ctx.fillStyle = "#8d6e63";
  ctx.beginPath();
  ctx.arc(x - r + 3, y - r + 3, r * 0.65, 0, Math.PI * 2);
  ctx.arc(x + r - 3, y - r + 3, r * 0.65, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#ffcdd2";
  ctx.beginPath();
  ctx.arc(x - r + 3, y - r + 3, r * 0.4, 0, Math.PI * 2);
  ctx.arc(x + r - 3, y - r + 3, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#a1887f";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#5d4037";
  ctx.stroke();
  
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x - 4, y - 3, 3, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 3, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.arc(x - 4, y - 3, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 3, 1.5, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#212121";
  ctx.beginPath();
  ctx.arc(x, y + 4, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

//Cheese
function drawCheese(x, y) {
  if (!ctx || !cheese.active) return;
  
  ctx.fillStyle = "#ffc107";
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 10);
  ctx.lineTo(x + 14, y + 10);
  ctx.lineTo(x + 14, y - 10);
  ctx.closePath();
  ctx.fill();
  
  ctx.fillStyle = "#ff9800";
  ctx.beginPath();
  ctx.arc(x + 2, y + 3, 2, 0, Math.PI * 2);
  ctx.arc(x + 8, y - 1, 1.5, 0, Math.PI * 2);
  ctx.arc(x - 3, y + 6, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function updateJerryAI() {
  var distX = jerry.x - tom.x;
  var distY = jerry.y - tom.y;
  var distanceToTom = Math.hypot(distX, distY);
  
  if (distanceToTom < 120 && distanceToTom > 0) {
    jerry.dx = (distX / distanceToTom) * (jerry.speed * 1.35);
    jerry.dy = (distY / distanceToTom) * (jerry.speed * 1.35);
  } else {
	  
  jerry.changeTimer++;
    if (jerry.changeTimer > 40) {
      jerry.changeTimer = 0;
      var angle = Math.random() * Math.PI * 2;
      jerry.dx = Math.cos(angle) * jerry.speed;
      jerry.dy = Math.sin(angle) * jerry.speed;
    }
  }

  jerry.x += jerry.dx;
  jerry.y += jerry.dy;
  
  if (jerry.x < jerry.radius) { jerry.x = jerry.radius; jerry.dx *= -1; }
  if (jerry.x > canvas.width - jerry.radius) { jerry.x = canvas.width - jerry.radius; jerry.dx *= -1; }
  if (jerry.y < jerry.radius) { jerry.y = jerry.radius; jerry.dy *= -1; }
  if (jerry.y > canvas.height - jerry.radius) { jerry.y = canvas.height - jerry.radius; jerry.dy *= -1; }
}

function gameUpdate() {
  if (!isPlaying || !ctx) return;

  tom.x += tom.dx;
  tom.y += tom.dy;
  
  if (tom.x < tom.radius) tom.x = tom.radius;
  if (tom.x > canvas.width - tom.radius) tom.x = canvas.width - tom.radius;
  if (tom.y < tom.radius) tom.y = tom.radius;
  if (tom.y > canvas.height - tom.radius) tom.y = canvas.height - tom.radius;

  updateJerryAI();
  
   var catchDist = Math.hypot(tom.x - jerry.x, tom.y - jerry.y);
  if (catchDist < tom.radius + jerry.radius) {
    score += 10;
    document.getElementById("scoreText").textContent = score;
	
   jerry.x = Math.random() * (canvas.width - 80) + 40;
    jerry.y = Math.random() * (canvas.height - 80) + 40;
  }
  
  if (cheese.active) {
    var cheeseDist = Math.hypot(tom.x - cheese.x, tom.y - cheese.y);
    if (cheeseDist < tom.radius + cheese.radius) {
      score += 5;
      document.getElementById("scoreText").textContent = score;
      cheese.x = Math.random() * (canvas.width - 60) + 30;
      cheese.y = Math.random() * (canvas.height - 60) + 30;
    }
  }
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCheese(cheese.x, cheese.y);
  drawJerry(jerry.x, jerry.y, jerry.radius);
  drawTom(tom.x, tom.y, tom.radius);

  gameLoopId = requestAnimationFrame(gameUpdate);
}

function startTomJerryGame() {
  if (isPlaying) return;
  isPlaying = true;
  score = 0;
  timeLeft = 30;
  document.getElementById("scoreText").textContent = score;
  document.getElementById("timerText").textContent = timeLeft;

  tom.x = 60;
  tom.y = 60;
  tom.dx = 0;
  tom.dy = 0;

  jerry.x = canvas.width - 60;
  jerry.y = canvas.height - 60;

  clearInterval(gameTimer);
  gameTimer = setInterval(function () {
    timeLeft--;
    var timerEl = document.getElementById("timerText");
    if (timerEl) timerEl.textContent = timeLeft;

    if (timeLeft <= 0) {
      endTomJerryGame();
    }
  }, 1000);

  gameUpdate();
}

function endTomJerryGame() {
  isPlaying = false;
  clearInterval(gameTimer);
  cancelAnimationFrame(gameLoopId);

  if (!ctx) return;
  ctx.fillStyle = "rgba(18, 58, 107, 0.85)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px Arial";
  ctx.textAlign = "center";
  ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = "#9fd0ff";
  ctx.font = "18px Arial";
  ctx.fillText("Your Final Score: " + score + " points", canvas.width / 2, canvas.height / 2 + 25);
}

function resetTomJerryGame() {
  isPlaying = false;
  clearInterval(gameTimer);
  cancelAnimationFrame(gameLoopId);
  score = 0;
  timeLeft = 30;
  document.getElementById("scoreText").textContent = "0";
  document.getElementById("timerText").textContent = "30";

  tom.x = 60;
  tom.y = 60;
  tom.dx = 0;
  tom.dy = 0;
  jerry.x = canvas ? canvas.width - 60 : 400;
  jerry.y = canvas ? canvas.height - 60 : 280;

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCheese(cheese.x, cheese.y);
    drawJerry(jerry.x, jerry.y, jerry.radius);
    drawTom(tom.x, tom.y, tom.radius);
  }
}

if (ctx) {
  drawCheese(cheese.x, cheese.y);
  drawJerry(jerry.x, jerry.y, jerry.radius);
  drawTom(tom.x, tom.y, tom.radius);
}

var board = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0]
];

var mathScore = 0;
var mathTimeLeft = 30;
var mathTimer = null;
var isMathPlaying = false;

function endMathGame() {
  isMathPlaying = false;
  clearInterval(mathTimer);
  alert("Time's Up! 🏁\nYour Final Score: " + mathScore + " points!");
}

function renderBoard() {
  var boardEl = document.getElementById("mathBoard");
  if (!boardEl) return;
  boardEl.innerHTML = "";

  for (var r = 0; r < 3; r++) {
    for (var c = 0; c < 3; c++) {
      var val = board[r][c];
      var tile = document.createElement("div");
      tile.className = "tile" + (val > 0 ? " tile-" + val : "");
      tile.textContent = val > 0 ? val : "";
      boardEl.appendChild(tile);
    }
  }
}

// Add a new random block (2 or 4)
function addRandomTile() {
  var emptyCells = [];
  for (var r = 0; r < 3; r++) {
    for (var c = 0; c < 3; c++) {
      if (board[r][c] === 0) emptyCells.push({ r: r, c: c });
    }
  }
  if (emptyCells.length > 0) {
    var pick = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[pick.r][pick.c] = Math.random() < 0.75 ? 2 : 4;
  }
}

// Slide & Combine Row Logic
function slideRow(row) {
  var filtered = row.filter(function (x) { return x !== 0; });
  for (var i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      mathScore += filtered[i];
      filtered[i + 1] = 0;
    }
  }
  filtered = filtered.filter(function (x) { return x !== 0; });
  while (filtered.length < 3) filtered.push(0);
  return filtered;
}

// Move in 4 directions
function move(direction) {
  if (!isMathPlaying) return;

  var changed = false;
  var oldBoard = JSON.stringify(board);

  if (direction === "left") {
    for (var r = 0; r < 3; r++) board[r] = slideRow(board[r]);
  } else if (direction === "right") {
    for (var r = 0; r < 3; r++) {
      board[r].reverse();
      board[r] = slideRow(board[r]);
      board[r].reverse();
    }
  } else if (direction === "up") {
    for (var c = 0; c < 3; c++) {
      var col = [board[0][c], board[1][c], board[2][c]];
      col = slideRow(col);
      for (var r = 0; r < 3; r++) board[r][c] = col[r];
    }
  } else if (direction === "down") {
    for (var c = 0; c < 3; c++) {
      var col = [board[2][c], board[1][c], board[0][c]];
      col = slideRow(col);
      board[2][c] = col[0];
      board[1][c] = col[1];
      board[0][c] = col[2];
    }
  }

  if (JSON.stringify(board) !== oldBoard) {
    addRandomTile();
    document.getElementById("mathScore").textContent = mathScore;
    renderBoard();
  }
}

// Keyboard controls
window.addEventListener("keydown", function (e) {
  if (isMathPlaying && ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
  if (!isMathPlaying) return;
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") move("left");
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") move("right");
  if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") move("up");
  if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") move("down");
});

// Touch and Swipe / Drag
var startX = 0, startY = 0;
var boardEl = document.getElementById("mathBoard");

function handleStart(x, y) {
  startX = x;
  startY = y;
}

function handleEnd(endX, endY) {
  var diffX = endX - startX;
  var diffY = endY - startY;
  var minSwipe = 30;

  if (Math.abs(diffX) > Math.abs(diffY)) {
    if (Math.abs(diffX) > minSwipe) {
      move(diffX > 0 ? "right" : "left");
    }
  } else {
    if (Math.abs(diffY) > minSwipe) {
      move(diffY > 0 ? "down" : "up");
    }
  }
}

// Touch (Mobile phone)
if (boardEl) {
  boardEl.addEventListener("touchstart", function (e) {
    handleStart(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  boardEl.addEventListener("touchend", function (e) {
    handleEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  });

// Mouse (Computer screen)
  var isMouseDown = false;
  boardEl.addEventListener("mousedown", function (e) {
    isMouseDown = true;
    handleStart(e.clientX, e.clientY);
  });

  window.addEventListener("mouseup", function (e) {
    if (isMouseDown) {
      isMouseDown = false;
      handleEnd(e.clientX, e.clientY);
    }
  });
}

// Start 30s Game
function startMathGame() {
  isMathPlaying = true;
  mathScore = 0;
  mathTimeLeft = 30;
  board = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0]
  ];

  document.getElementById("mathScore").textContent = mathScore;
  document.getElementById("mathTimer").textContent = mathTimeLeft;

  addRandomTile();
  addRandomTile();
  renderBoard();

  clearInterval(mathTimer);
  mathTimer = setInterval(function () {
    mathTimeLeft--;
    document.getElementById("mathTimer").textContent = mathTimeLeft;
    if (mathTimeLeft <= 0) {
      endMathGame();
    }
  }, 1000);
}

function endMathGame() {
  isMathPlaying = false;
  clearInterval(mathTimer);

  if (mathScore > bestScore) {
    bestScore = mathScore;
    localStorage.setItem("mathBestScore", bestScore);
    document.getElementById("mathBest").textContent = bestScore;
  }

  alert("Time's Up! 🏁\nYour Final Score: " + mathScore + " points!");
}

function resetMathGame() {
  isMathPlaying = false;
  clearInterval(mathTimer);
  mathScore = 0;
  mathTimeLeft = 30;
  document.getElementById("mathScore").textContent = "0";
  document.getElementById("mathTimer").textContent = "30";

  board = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0]
  ];
  renderBoard();
}

renderBoard();