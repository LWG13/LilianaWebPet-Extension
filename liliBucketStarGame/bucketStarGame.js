function createBucketStarGame({ root, assetsBase = "./assets/", onClose }) {

  if (!root) throw new Error("createBucketStarGame cần một phần tử root.");

  root.innerHTML = `
    <header class="game__header">
      <div class="stat">
        <span class="stat__label">ĐIỂM</span>
        <div style="display: flex;">
          <strong id="score">0</strong>
          <strong id="getGold" style="padding-left: 5px; transition: 0.25s; color: yellow;"></strong>
        </div>
      </div>

      <h1 class="game__title">Catch the Stars</h1>

      <div class="stat stat--right">
        <span class="stat__label">THỜI GIAN</span>
        <strong><span id="time">60</span>s</strong>
      </div>
      <button class="game__close" id="close-game" type="button" aria-label="Thoát game">
  ×
      </button>
    </header>

    <div class="game__field" id="game-field" aria-label="Khu vực hứng sao">
      <div class="game__hint" id="hint">Nhấn Bắt đầu để chơi</div>

      <img
        class="bucket"
        id="bucket"
        src="${assetsBase}bucket.png"
        alt="Giỏ hứng sao"
        draggable="false"
      >

      <div class="game__overlay" id="overlay">
        <div class="result-card">
          <h2 id="overlay-title">Sẵn sàng chưa?</h2>
          <p id="overlay-message">
            Đạt 110 điểm để chiến thắng<br>
            Kéo giỏ sang trái hoặc phải để hứng sao.
          </p>
          <button id="start-button" type="button">Bắt đầu</button>
        </div>
      </div>
    </div>

    <footer class="game__footer">
      <span>🔹 Sao xanh: 1 điểm</span>
      <span>⭐ Sao vàng: 5 điểm (10%)</span>
    </footer>
  `;
  
  const field = root.querySelector("#game-field");
  const bucket = root.querySelector("#bucket");
  const scoreText = root.querySelector("#score");
  const timeText = root.querySelector("#time");
  const overlay = root.querySelector("#overlay");
  const overlayTitle = root.querySelector("#overlay-title");
  const overlayMessage = root.querySelector("#overlay-message");
  const startButton = root.querySelector("#start-button");
  const hint = root.querySelector("#hint");
  const getGoldText = root.querySelector("#getGold")
  const closeButton = root.querySelector("#close-game");
  
  let score = 0;
  let timeLeft = 60;
  let isRunning = false;
  let animationId = null;
  let spawnTimer = null;
  let countdownTimer = null;
  let lastFrameTime = 0;
  let bucketX = 0;
  let activePointerId = null;
  let destroyed = false;
  const stars = [];
 
  const BUCKET_WIDTH = 112;
  const STAR_SIZE = 38;
  const GAME_DURATION = 60;
  
  const controller = window.lilianaGameController;
  
  function setBucketX(x) {
    const maxX = field.clientWidth - bucket.offsetWidth;
    bucketX = Math.max(0, Math.min(x, maxX));
    bucket.style.left = `${bucketX + bucket.offsetWidth / 2}px`;
  }

  function placeBucketAtCenter() {
    setBucketX((field.clientWidth - bucket.offsetWidth) / 2);
  }

  function updateScore() {
    scoreText.textContent = String(score);
  }

  function updateTime() {
    timeText.textContent = String(timeLeft);
  }

  function createStar() {
    if (!isRunning) return;

    const isGold = Math.random() < 0.15;
    const star = document.createElement("img");
    star.className = "falling-star";
    star.src = `${assetsBase}${isGold ? "gold-star.png" : "blue-star.png"}`;
    star.alt = isGold ? "Sao vàng" : "Sao xanh";
    star.draggable = false;

    const maxX = Math.max(0, field.clientWidth - STAR_SIZE);
    const x = Math.random() * maxX;
    const speed = 150 + Math.random() * 100;

    star.style.left = `${x}px`;
    star.style.top = `- ${STAR_SIZE}px`.replace(" ", "");
    field.appendChild(star);

    stars.push({
      element: star,
      x,
      y: -STAR_SIZE,
      speed,
      value: isGold ? 5 : 1,
      caught: false
    });
  }

  function removeStar(index) {
    stars[index].element.remove();
    stars.splice(index, 1);
  }

function checkCatch(star) {
  const bucketTop = field.clientHeight - bucket.offsetHeight - 8;

  const bucketLeft = bucketX + bucket.offsetWidth * 0.19;
  const bucketRight = bucketX + bucket.offsetWidth * 0.81;

  const starLeft = star.x;
  const starRight = star.x + STAR_SIZE;
  const starBottom = star.y + STAR_SIZE;

  return (
    starBottom >= bucketTop + 13 &&
    star.y <= bucketTop + 39 &&
    starRight >= bucketLeft &&
    starLeft <= bucketRight
  );
}
  let getGoldTextTimer = null
  function updateStars(deltaSeconds) {
    for (let i = stars.length - 1; i >= 0; i--) {
      const star = stars[i];
      const SPEED_INCREASE = 100;
      star.speed += SPEED_INCREASE * deltaSeconds
      star.y += star.speed * deltaSeconds;
      star.element.style.top = `${star.y}px`;

      if (checkCatch(star)) {
        if(star.value === 5) {
          clearTimeout(getGoldTextTimer)
          getGoldText.style.opacity = 1
          getGoldText.textContent = ` +${star.value}`
          
          getGoldTextTimer = setTimeout(() => {
            getGoldText.style.opacity = 0
            getGoldText.textContent = ""
          },1000)
        }
        score += star.value;
        controller?.catchStar()
        updateScore();
        removeStar(i);
      } else if (star.y > field.clientHeight) {
        controller?.missStar()
        removeStar(i);
      }
    }
  }

  function gameLoop(timestamp) {
    if (!isRunning) return;

    if (!lastFrameTime) lastFrameTime = timestamp;
    const deltaSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.04);
    lastFrameTime = timestamp;

    updateStars(deltaSeconds);
    animationId = requestAnimationFrame(gameLoop);
  }

  function clearStars() {
    for (const star of stars) star.element.remove();
    stars.length = 0;
  }

  function finishGame() {
    if (!isRunning) return;
    isRunning = false;

    clearInterval(spawnTimer);
    clearInterval(countdownTimer);
    cancelAnimationFrame(animationId);
    clearStars();
    clearTimeout(getGoldTextTimer);
    getGoldTextTimer = null;
    getGoldText.style.opacity = "0";
    getGoldText.textContent = "";
    activePointerId = null;
    
    const isWin = score >= 110;
    
    overlayTitle.textContent = isWin
      ? "Chiến thắng!"
      : "Thử lại nhé!"                         
    overlayMessage.textContent = `Bạn đã ghi được ${score} điểm.`;
    startButton.textContent = "Chơi lại";
    overlay.hidden = false;
    hint.textContent = "Trò chơi đã kết thúc";
    
    if (isWin) {
      controller?.gameWin();
    } else {
      controller?.gameLose();
    }
  }
  
  let gameModeStarted = false;

  function startGame() {
    if (destroyed) return;

    controller?.gameStart();
    gameModeStarted = true;
    
    
    clearInterval(spawnTimer);
    clearInterval(countdownTimer);
    cancelAnimationFrame(animationId);
    clearStars();

    score = 0;
    timeLeft = GAME_DURATION;
    isRunning = true;
    lastFrameTime = 0;
    
    
    
    updateScore();
    updateTime();
    placeBucketAtCenter();
    
    
    overlay.hidden = true;
    hint.textContent = "Kéo giỏ sang trái hoặc phải để hứng sao";

    createStar();
    spawnTimer = setInterval(createStar, 750);

    countdownTimer = setInterval(() => {
      if (!isRunning) return;
      timeLeft -= 1;
      updateTime();
      if (timeLeft <= 0) finishGame();
    }, 1000);

    animationId = requestAnimationFrame(gameLoop);
  }

  function pointerMove(event) {
    if (!isRunning || activePointerId !== event.pointerId) return;
    const rect = field.getBoundingClientRect();
    const nextLeft = event.clientX - rect.left - bucket.offsetWidth / 2;
    setBucketX(nextLeft);
  }

  function pointerDown(event) {
    if (!isRunning) return;
    activePointerId = event.pointerId;
    field.setPointerCapture?.(event.pointerId);
    pointerMove(event);
  }

  function pointerUp(event) {
    if (activePointerId !== event.pointerId) return;
    activePointerId = null;
  }

  startButton.addEventListener("click", startGame);
  field.addEventListener("pointerdown", pointerDown);
  field.addEventListener("pointermove", pointerMove);
  field.addEventListener("pointerup", pointerUp);
  field.addEventListener("pointercancel", pointerUp);
  window.addEventListener("resize", placeBucketAtCenter);
  closeButton.addEventListener("click", destroy);
  
  placeBucketAtCenter();

  function destroy() {
    if (destroyed) return;
    destroyed = true;

    isRunning = false;

    clearInterval(spawnTimer);
    clearInterval(countdownTimer);
    clearTimeout(getGoldTextTimer);

    cancelAnimationFrame(animationId);
    clearStars();

    startButton.removeEventListener("click", startGame);
    field.removeEventListener("pointerdown", pointerDown);
    field.removeEventListener("pointermove", pointerMove);
    field.removeEventListener("pointerup", pointerUp);
    field.removeEventListener("pointercancel", pointerUp);
    window.removeEventListener("resize", placeBucketAtCenter);
    closeButton.removeEventListener("click", destroy);

    if (gameModeStarted) {
        controller?.gameEnd();
        gameModeStarted = false;
    }
    onClose?.();
  }
    
  
  return {
    start: startGame,
    destroy
  };
}
