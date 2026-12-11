export function initSnakeGame() {
  const canvas = document.getElementById('snake-game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const startBtn = document.getElementById('start-snake-btn');
  const scoreDisplay = document.getElementById('snake-score');

  const gridSize = 20;
  let snake = [{ x: 200, y: 200 }];
  let food = { x: 100, y: 100 };
  let dx = gridSize;
  let dy = 0;
  let score = 0;
  let gameLoop;
  let isPlaying = false;

  function randomFood() {
    food = {
      x: Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize,
      y: Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize
    };
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw food (violet)
    ctx.fillStyle = '#b19cd9'; 
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
    
    // Draw snake (cyan head, pink body)
    snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? '#00e5ff' : '#ff80ab';
      ctx.fillRect(part.x, part.y, gridSize, gridSize);
      ctx.strokeStyle = '#1a1a2e';
      ctx.strokeRect(part.x, part.y, gridSize, gridSize);
    });
  }

  function update() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check collision with walls
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
      return gameOver();
    }
    
    // Check collision with self
    for (let i = 0; i < snake.length; i++) {
      if (head.x === snake[i].x && head.y === snake[i].y) {
        return gameOver();
      }
    }
    
    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      scoreDisplay.textContent = `Score: ${score}`;
      randomFood();
    } else {
      snake.pop();
    }
    
    draw();
  }

  function gameOver() {
    clearInterval(gameLoop);
    isPlaying = false;
    startBtn.textContent = 'Play Again';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ff80ab';
    ctx.font = '30px Bungee';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2);
  }

  function resetGame() {
    snake = [{ x: 200, y: 200 }];
    dx = gridSize;
    dy = 0;
    score = 0;
    scoreDisplay.textContent = `Score: ${score}`;
    randomFood();
    isPlaying = true;
    startBtn.textContent = 'Restart';
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, 100);
  }

  startBtn.addEventListener('click', resetGame);

  // Prevent scrolling when using arrow keys during gameplay
  window.addEventListener("keydown", function(e) {
      if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code) > -1 && isPlaying) {
          e.preventDefault();
      }
  }, false);

  document.addEventListener('keydown', (e) => {
    if (!isPlaying) return;
    
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;
    
    if (e.key === 'ArrowLeft' && !goingRight) {
      dx = -gridSize;
      dy = 0;
    }
    if (e.key === 'ArrowUp' && !goingDown) {
      dx = 0;
      dy = -gridSize;
    }
    if (e.key === 'ArrowRight' && !goingLeft) {
      dx = gridSize;
      dy = 0;
    }
    if (e.key === 'ArrowDown' && !goingUp) {
      dx = 0;
      dy = gridSize;
    }
  });

  // Mobile D-Pad Controls
  document.getElementById('dpad-up')?.addEventListener('click', () => {
    if (isPlaying && dy !== gridSize) { dx = 0; dy = -gridSize; }
  });
  document.getElementById('dpad-down')?.addEventListener('click', () => {
    if (isPlaying && dy !== -gridSize) { dx = 0; dy = gridSize; }
  });
  document.getElementById('dpad-left')?.addEventListener('click', () => {
    if (isPlaying && dx !== gridSize) { dx = -gridSize; dy = 0; }
  });
  document.getElementById('dpad-right')?.addEventListener('click', () => {
    if (isPlaying && dx !== -gridSize) { dx = gridSize; dy = 0; }
  });

  // Initial draw
  draw();
}
