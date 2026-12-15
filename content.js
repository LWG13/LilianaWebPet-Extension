function initLiliana() {
// ==========================================
// ASSET URL FUNCTION
// ==========================================

function assetUrlLocal(path) {
    if (
        typeof chrome !== "undefined" &&
        chrome.runtime &&
        typeof chrome.runtime.getURL === "function"
    ) {
        return chrome.runtime.getURL(path);
    }

    return path;
}
const ASSET_BASE = "https://cdn.jsdelivr.net/gh/LWG13/LilianaWebPet-Extension@v1.0.1";

function assetUrl(relativePath) {
    const cleanPath = String(relativePath).replace(/^\/+/, "");
    return `${ASSET_BASE}/${cleanPath}`;
}
// ==========================================
// DOM
// ==========================================

function ensurePetDOM() {
    let root = document.getElementById("liliana");

    if (!root) {
        root = document.createElement("div");
        root.id = "liliana";
        root.className = "pet standing";

        root.innerHTML = `
            <div id="pet-speech-bubble" class="speech-bubble"></div>

            <div id="pet-visual">
                <img
                    id="pet-image"
                    src="${assetUrl("asset/standing/standing.png")}"
                    alt="Liliana"
                    draggable="false"
                >

                <div id="hitboxes">
                    <div class="hitbox" id="head-area" data-action="head"></div>
                    <div class="hitbox" id="ear-area" data-action="ear"></div>
                    <div class="hitbox" id="body-area" data-action="body"></div>
                    <div class="hitbox" id="tail-area" data-action="tail"></div>
                </div>
            </div>
        `;

        (document.body || document.documentElement).appendChild(root);
    }

    // Luôn thiết lập bong bóng, kể cả khi root đã tồn tại trong HTML
    const bubbleEl = root.querySelector("#pet-speech-bubble");

    if (bubbleEl) {
        Object.assign(bubbleEl.style, {
            position: "absolute",
            bottom: "calc(100% + 130px)",
            left: "50%",
            transform: "translateX(-50%)",
            marginBottom: "8px",
            padding: "6px 11px",
            background: "rgba(255, 255, 255, 0.96)",
            color: "#222",
            fontSize: "12px",
            fontWeight: "600",
            lineHeight: "1.35",
            border: "1px solid lightblue",
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.18)",
            pointerEvents: "none",
            opacity: "0",
            width: "220px",
            transition: "opacity 0.25s ease",
            whiteSpace: "normal",
            overflowWrap: "break-word",
            textAlign: "center",
            maxWidth: "220px",
            zIndex: "2147483647"
        });
    }

    return root;
}

const liliana = ensurePetDOM();
const bubbleSpeech = document.getElementById("pet-speech-bubble");
const petImage = document.getElementById("pet-image");
const hitboxes = document.getElementById("hitboxes");
const petVisual = document.getElementById("pet-visual");

if (!liliana || !petImage || !hitboxes || !petVisual) {
    console.error("Liliana Web Pet: Missing DOM elements!");
    return;
}

console.log("Liliana Web Pet initialized!");

// ==========================================
// STATE
// ==========================================

const petState = {
    pose: "standing",
    action: null,
    interaction: null,
    direction: "idle",
    isVisible: true,
    isDragging: false,
    isSleeping: false,
    isWakingUp: false,
    isBrushTail: false
};

// ==========================================
// SCALE
// ==========================================

const imageScale = {
    standing: 2.3,
    sitting: 2.3,
    sittingFall: 1.65,
    left: 2.3,
    right: 2.3,
    sleep: 1.65,
    interaction: 2.32,
    dragging: 2.3,
    falling: 2.3,
    sitDown: 2.3,
};

function applyScale(scaleValue) {
    petVisual.style.transform = `scale(${scaleValue})`;
}

// ==========================================
// IMAGES
// ==========================================

const petImages = {
    sittingFall: [assetUrl("asset/sitting/sitting4.png")],
    standing: [
      ...Array.from({ length: 3 }, (_, i) =>
        assetUrl(`asset/standing/standing${i + 1}.png`)
      ),
      ...Array.from({ length: 2 }, (_, i) =>
        assetUrl(`asset/standing/standing${2 - i}.png`)
      )
    ],
    dragging: [assetUrl("asset/interaction/drag.png")],
    falling: [assetUrl("asset/interaction/falling.png")],
    left: [assetUrl("asset/walking/walkLeft.png")],
    right: [assetUrl("asset/walking/walkRight.png")],
    sitDown: [assetUrl("asset/waking/waking4.png")]
};

const sitDown = [
    assetUrl("asset/standing/standing.png"),
    ...Array.from({ length: 4 }, (_, i) =>
        assetUrl(`asset/sitDown/sitDown${i + 1}.png`)
    ),
];

const brushTail = Array.from({ length: 4 }, (_, i) =>
    assetUrl(`asset/tailBrush/tailBrush${i + 1}.png`)
);

const sittingFrames = [
    assetUrl("asset/sitting/sitting1.png"),
    assetUrl("asset/sitting/sitting2.png"),
    assetUrl("asset/sitting/sitting3.png"),
    assetUrl("asset/sitting/sitting2.png")
];

const wakingUpFrames = Array.from(
    { length: 4 },
    (_, index) => assetUrl(`asset/waking/waking${index + 1}.png`)
);

const sleepFrames = Array.from(
    { length: 8 },
    (_, index) => assetUrl(`asset/sleep/sleep${index + 1}.png`)
);

const handWaveFrames = [
    assetUrl("asset/handWave/handWave1.png"),
    assetUrl("asset/handWave/handWave2.png")
];

const interactionImages = {
    head: [
        assetUrl("asset/interaction/clickHead1.png"),
        assetUrl("asset/interaction/clickHead2.png"),
        assetUrl("asset/interaction/clickHead3.png")
    ],
    body: [
        assetUrl("asset/interaction/clickBody1.png"),
        assetUrl("asset/interaction/clickBody2.png"),
        assetUrl("asset/interaction/clickBody3.png")
    ],
    tail: [
        assetUrl("asset/interaction/clickTail1.png"),
        assetUrl("asset/interaction/clickTail2.png"),
        assetUrl("asset/interaction/clickTail3.png")
    ],
    ear: [
        assetUrl("asset/interaction/clickEar1.png"),
        assetUrl("asset/interaction/clickEar2.png")
    ],
    drag: [
        assetUrl("asset/interaction/drag.png")
    ]
};

const complimentBeauty = [
    assetUrl("asset/compliment/surprise.png"),
    ...Array.from({ length: 4 }, (_, i) =>
        assetUrl(`asset/compliment/beautyCompliment/beautiful${i + 1}.png`)
    ),
    ...Array.from({ length: 3 }, (_, i) =>
        assetUrl(`asset/compliment/beautyCompliment/beautiful${3 - i}.png`)
    )
];

const complimentTail = [
    assetUrl("asset/compliment/surprise.png"),
    ...Array.from({ length: 4 }, (_, i) =>
        assetUrl(`asset/compliment/tailCompliment/showTail${i + 1}.png`)
    ),
    ...Array.from({ length: 3 }, (_, i) =>
        assetUrl(`asset/compliment/tailCompliment/showTail${3 - i}.png`)
    )
];

const bucketStarEmotion = {
    win: Array.from({ length: 2 }, (_, i) =>
        assetUrl(`asset/gameEmotion/win/win${i + 1}.png`)
    ),
    lose: assetUrl("asset/gameEmotion/loss/loss.png"),
    catchStar: Array.from({ length: 2 }, (_, i) =>
        assetUrl(`asset/gameEmotion/catchStar/catchStar${i + 1}.png`)
    ),
    missStar: Array.from({ length: 2 }, (_, i) =>
        assetUrl(`asset/gameEmotion/missStar/missStar${i + 1}.png`)
    )
};

// ==========================================
// PRELOAD & LAG-SAFE IMAGE MANAGER
// ==========================================

const preloadedImageCache = new Map();
const loadingImagePromises = new Map();

function isImageReady(url) {
    return Boolean(url && preloadedImageCache.has(url));
}

function loadImageSafely(url) {
    if (!url) return Promise.resolve(null);

    if (preloadedImageCache.has(url)) {
        return Promise.resolve(preloadedImageCache.get(url));
    }

    if (loadingImagePromises.has(url)) {
        return loadingImagePromises.get(url);
    }

    const promise = new Promise((resolve) => {
        const img = new Image();

        img.onload = () => {
            preloadedImageCache.set(url, img);
            loadingImagePromises.delete(url);
            resolve(img);
        };

        img.onerror = () => {
            loadingImagePromises.delete(url);
            resolve(null);
        };

        img.src = url;
    });

    loadingImagePromises.set(url, promise);
    return promise;
}

function preloadImages(urls) {
    const list = Array.isArray(urls)
        ? urls.filter(Boolean)
        : [urls].filter(Boolean);

    return Promise.all(list.map((url) => loadImageSafely(url)));
}

/**
 * Gán URL an toàn:
 * - Đã nằm trong cache: áp dụng ngay.
 * - Chưa có: bắt đầu tải ngầm, chỉ áp dụng nếu trạng thái vẫn hợp lệ.
 */
function applyImageWhenReady(url, shouldApply = () => true) {
    if (!url || !petImage) return;

    if (isImageReady(url)) {
        if (shouldApply() && petImage.src !== url) {
            petImage.src = url;
        }
        return;
    }

    loadImageSafely(url).then((img) => {
        if (img && shouldApply() && petImage.src !== url) {
            petImage.src = url;
        }
    });
}

function transitionFrameWithLagGuard({
    targetUrl,
    shouldApply = () => true,
    retryCount = 0,
    maxWaitRetries = 3,
    onProceed
}) {
    if (!shouldApply()) return;

    if (!targetUrl || isImageReady(targetUrl)) {
        if (targetUrl && petImage.src !== targetUrl) {
            petImage.src = targetUrl;
        }
        onProceed?.(true);
        return;
    }

    preloadImages([targetUrl]);

    if (retryCount < maxWaitRetries) {
        onProceed?.(false, retryCount + 1);
        return;
    }

    onProceed?.(true, 0);
}

// Preload nhẹ các ảnh cốt lõi khi khởi tạo
preloadImages([
    petImages.standing,
    petImages.sitting,
    petImages.left,
    petImages.right,
    petImages.dragging,
    petImages.falling,
    ...sittingFrames,
    ...handWaveFrames,
    petImages.sittingFall
]);

// ==========================================
// AUDIO
// ==========================================
const bubbleSound = [
    new Audio(assetUrlLocal("sound/heh.mp3")),
    new Audio(assetUrlLocal("sound/ehh.mp3")),
    new Audio(assetUrlLocal("sound/laugh.mp3"))
];

const complimentSound = [
    new Audio(assetUrlLocal("sound/ara-ara.mp3")),
    new Audio(assetUrlLocal("sound/chuckle.mp3"))
];

// ==========================================
// TIMERS
// ==========================================

let standingIntervalId = null;
let standingFrameIndex = 0;
let standingSessionId = 0;

let sittingIntervalId = null;
let sittingFrameIndex = 0;

let interactionTimer = null;
let standingTimer = null;
let sittingFallTimer = null;

let walkAnimationId = null;
let walkDecisionTimer = null;

let fallAnimationId = null;
let velocityY = 0;

let handWaveIntervalId = null;
let handWaveTimeoutId = null;
let handWaveFrameIndex = 0;

let idleTimeoutId = null;
let sleepFrameTimeoutId = null;

let wakingUpTimer = null;
let wakeTransitionTimer = null;

let pendingAction = null;

let wasDragged = false;
let dragResetTimer = null;

let pokeCount = 0;
let idleResetTimer = null;
let bubbleHideTimer = null;
let bubbleAudioCtx = null;
let bubbleGainNode = null;
const connectedBubbleSounds = new WeakSet();

// ==========================================
// CONFIG
// ==========================================

const STANDING_FRAME_INTERVAL_MS = 1000;

const IDLE_SLEEP_DELAY = 3 * 60 * 1000;
const SLEEP_FRAME_DURATION = 600;

const HAND_WAVE_FRAME_INTERVAL_MS = 600;
const HAND_WAVE_DURATION_MS = 4500;

const WALK_SPEED = 0.6;
const WALK_STAND_PAUSE_CHANCE = 0.5; // 50% cơ hội đứng yên 10s khi đi bộ
const WALK_STAND_PAUSE_MS = 10000;   // Đứng yên 10 giây rồi đi bộ tiếp
const DRAG_THRESHOLD = 5;
const GRAVITY = 0.35;

const LILI_BUBBLE_CONFIG = {
    pokeThreshold: 4,
    idleResetMs: 8000,
    bubbleDurationMs: 4500,
    soundVolume: 1.20
};

const LILI_QUOTES_BY_PART = {
    head: [
        "Xoa đầu nhẹ thôi nhé, rối tóc tớ mất!",
        "Hôm nay cậu đang làm gì thế?",
        "Có chuyện gì vui kể tớ nghe với!"
    ],
    ear: [
        "Tai tớ nhạy lắm đấy, đừng chạm bất ngờ vậy chứ!",
        "Nhột quá đi mất, cậu cố tình đúng không?",
        "Cần tớ đi cùng qua trang khác không?"
    ],
    body: [
        "Đang xem gì mà chăm chú vậy?",
        "Cậu ngồi máy lâu rồi đấy, nghỉ mắt chút đi.",
        "Hôm nay gió mát quá, tớ muốn đi dạo quanh màn hình."
    ],
    tail: [
        "Đừng có chọc vào đuôi tớ chứ!",
        "Đuôi tớ không phải đồ chơi đâu nhé!",
        "Á! Chạm vào đuôi là tớ giật mình đấy!"
    ],
    default: [
        "Hôm nay cậu đang làm gì thế?",
        "Có chuyện gì vui kể tớ nghe với!"
    ],
    compliment: {
        complimentBeauty: [
            "Cậu lại khen tớ xinh nữa rồi! Hehe, tớ thích lắm đó",
            "Eh? Cậu làm tớ ngại mất rồi, đồ đáng ghét!",
            "Hửm, xem ra hôm nay cậu có mắt nhìn tốt đấy!"
        ],
        complimentTail: [
            "Cậu thích đuôi của tớ sao? Đuôi tớ mềm mại lắm đó!",
            "Đuôi của tớ đáng yêu lắm đúng không? Cậu có mắt nhìn đấy",
            "Hihi~ Đừng nhìn đuôi tớ mãi thế, tớ ngại đó"
        ]
    },
    gameEmotion: {
        bucketStarGame: {
            lose: [
                "Huhu... lần này tớ thua mất rồi...",
                "Không sao đâu, lần sau chúng ta sẽ thắng nhé!",
                "Tớ hơi buồn một chút... nhưng vẫn vui vì được chơi cùng cậu!"
            ],

            win: [
                "Tuyệt vời!! Cậu thắng rồi!",
                "Oa! Cậu giỏi quá đi mất!",
                "Yeah! Chúng ta thắng rồi! Vui quá!"
            ],

            catchStar: [
                "Yay! Cậu bắt được sao rồi!",
                "Hay quá! Tiếp tục phát huy nhé!",
                "Tuyệt quá! Cậu làm tốt lắm!"
            ],

            missStar: [
                "A... tiếc quá, hụt mất rồi!",
                "Không sao đâu, thử lại nhé!",
                "Cố lên! Tớ tin cậu làm được mà!"
            ]
        }
    }
};

const LILI_QUOTES_POKE = [
    "Bấm nhiều quá rồi đấy nhé!",
    "Tớ dỗi thật đấy, đừng chọc nữa!",
    "Chọc hoài là tớ không thèm nói chuyện đâu!",
    "Tay cậu nhanh thật đấy, nhưng chọc vừa thôi chứ!",
    "Đừng bấm nữa mà, tớ chóng mặt rồi nè...",
    "Hứ, cậu cứ thế là tớ giận thật luôn đấy!"
];

// ==========================================
// TIMER MANAGER
// ==========================================

function stopIdleTimer() {
    clearTimeout(idleTimeoutId);
    idleTimeoutId = null;
}

function stopStandingTimer() {
    clearTimeout(standingTimer);
    standingTimer = null;
}

function stopSittingFall() {
    clearTimeout(sittingFallTimer);
    sittingFallTimer = null;
}

function stopSleepSequence() {
    clearTimeout(sleepFrameTimeoutId);
    sleepFrameTimeoutId = null;
}

// ==========================================
// VISUAL MANAGER
// ==========================================

function setPose(pose) {
    if (!petImages[pose]) {
        console.error("Invalid pose:", pose);
        return;
    }

    petState.pose = pose;
    applyScale(imageScale[pose] ?? 1);
    liliana.className = `pet ${pose}`;
    petVisual.className = `pet ${pose}`;

    const poseFrames = petImages[pose];
    const firstFrame = Array.isArray(poseFrames) ? poseFrames[0] : poseFrames;
    const targetPose = pose;

    applyImageWhenReady(firstFrame, () => petState.pose === targetPose);
}

setPose("standing");

// ==========================================
// STANDING IDLE ANIMATION
// ==========================================

function canRunStandingAnimation() {
    return (
        !isGameMode &&
        petState.isVisible &&
        !petState.isDragging &&
        !petState.isSleeping &&
        !petState.isWakingUp &&
        !petState.isBrushTail &&
        petState.interaction === null &&
        petState.action === null &&
        petState.pose === "standing" &&
        petState.direction === "idle" &&
        fallAnimationId === null &&
        sittingFallTimer === null &&
        standingTimer === null &&
        handWaveIntervalId === null &&
        handWaveTimeoutId === null &&
        complimentFrameIntervalId === null
    );
}

function stopStandingAnimation() {
    standingSessionId += 1;

    if (standingIntervalId !== null) {
        clearInterval(standingIntervalId);
        standingIntervalId = null;
    }

    standingFrameIndex = 0;
}

function startStandingAnimation() {
    stopStandingAnimation();

    if (!canRunStandingAnimation()) return;

    const frames = petImages.standing;
    if (!Array.isArray(frames) || frames.length === 0) return;

    preloadImages(frames);
    applyScale(imageScale.standing);

    const currentSession = standingSessionId;
    standingFrameIndex = 0;

    applyImageWhenReady(
        frames[0],
        () => currentSession === standingSessionId && canRunStandingAnimation()
    );

    if (frames.length === 1) return;

    standingIntervalId = setInterval(() => {
        if (currentSession !== standingSessionId || !canRunStandingAnimation()) {
            stopStandingAnimation();
            return;
        }

        standingFrameIndex = (standingFrameIndex + 1) % frames.length;
        const targetUrl = frames[standingFrameIndex];

        applyImageWhenReady(
            targetUrl,
            () => currentSession === standingSessionId && canRunStandingAnimation()
        );
        applyScale(imageScale.standing);
    }, STANDING_FRAME_INTERVAL_MS);
}

// ==========================================
// LILIANA GAME CONTROLLER
// ==========================================

let emotionTimer = null;
let emotionFrame = null;
let emotionTimeout = null;
let isPlayingEmotion = false;

function stopGameEmotion() {
    if (emotionTimer !== null) {
        clearInterval(emotionTimer);
        emotionTimer = null;
    }

    if (emotionFrame !== null) {
        cancelAnimationFrame(emotionFrame);
        emotionFrame = null;
    }

    if (emotionTimeout !== null) {
        clearTimeout(emotionTimeout);
        emotionTimeout = null;
    }
    isPlayingEmotion = false;
}

function playGameEmotion(images, totalDuration = 3000, type, fn = null) {
    if (!isGameMode || !images?.length) return;

    if (isPlayingEmotion && type !== "win" && type !== "loss") return;

    stopGameEmotion();
    preloadImages(images);

    isPlayingEmotion = true;

    let index = 0;
    let lagRetry = 0;

    const duration =
        type === "catchStar" ? 450 :
        type === "missStar" ? 570 :
        type === "win" ? 350 :
        null;

    applyImageWhenReady(images[0], () => isGameMode);

    if (type === "loss") {
        return;
    }

    if (images.length === 1) {
        return;
    }

    fn?.();

    emotionTimer = setInterval(() => {
        if (!isGameMode) {
            stopGameEmotion();
            return;
        }

        const nextIndex = (index + 1) % images.length;
        const candidateUrl = images[nextIndex];

        transitionFrameWithLagGuard({
            targetUrl: candidateUrl,
            shouldApply: () => isGameMode,
            retryCount: lagRetry,
            maxWaitRetries: 2,
            onProceed: (shouldAdvance, nextRetry = 0) => {
                if (shouldAdvance) {
                    index = nextIndex;
                    lagRetry = 0;
                } else {
                    lagRetry = nextRetry;
                }
            }
        });
    }, duration);

    if (type === "win") {
        return;
    }

    emotionTimeout = setTimeout(() => {
        stopGameEmotion();

        isPlayingEmotion = false;

        if (!isGameMode) return;

        setPose("standing");
    }, totalDuration);
}

let isGameMode = false;
let isGameFinished = false;
let savedGameModeState = null;

function enterGameMode() {
    if (isGameMode || !petState.isVisible) return;

    const rect = liliana.getBoundingClientRect();

    savedGameModeState = {
        left: rect.left,
        top: rect.top,
        wasSitting: petState.pose === "sitting"
    };

    isGameMode = true;
    isGameFinished = false;

    isPointerDown = false;
    petState.isDragging = false;
    wasDragged = false;

    cancelAllAnimations();

    petState.isSleeping = false;
    petState.isWakingUp = false;
    petState.isBrushTail = false;
    petState.isDragging = false;

    petState.action = null;
    petState.interaction = null;
    petState.direction = "idle";

    resetBubbleState();

    setPose("standing");
    liliana.style.position = "fixed";
    liliana.style.left = "75%";
    liliana.style.top = "auto";
    liliana.style.bottom = "1px";
    liliana.style.width = "80px";
    liliana.style.height = "80px";
    liliana.style.transform = "translateX(-50%)";

    hitboxes.style.pointerEvents = "none";
}

function exitGameMode() {
    if (!isGameMode) return;

    stopGameEmotion();

    resetBubbleState();

    isGameMode = false;
    isGameFinished = false;

    isPointerDown = false;
    petState.isDragging = false;
    petState.isSleeping = false;
    petState.isWakingUp = false;
    petState.isBrushTail = false;

    petState.action = null;
    petState.interaction = null;
    petState.direction = "idle";

    if (savedGameModeState) {
        liliana.style.transform = "none";
        liliana.style.bottom = "auto";
        liliana.style.left = `${savedGameModeState.left}px`;
        liliana.style.top = `${savedGameModeState.top}px`;
        liliana.style.width = "100px";
        liliana.style.height = "100px";
    }

    hitboxes.style.pointerEvents = "auto";

    setPose("standing");

    if (petState.isVisible) {
        if (savedGameModeState?.wasSitting) {
            petState.pose = "sitting";
            applyScale(imageScale.sitting);
            liliana.className = "pet sitting";
            petVisual.className = "pet sitting";
            startSittingAnimation();
        } else {
            startStandingAnimation();
        }

        resetIdleTimer();
    }

    savedGameModeState = null;
}

const lilianaGameController = {
    gameStart() {
        if (isGameMode) {
            isGameFinished = false;
            stopGameEmotion();
            setPose("standing");
            return;
        }
        enterGameMode();
    },

    catchStar() {
        if (!isGameMode || isGameFinished) return;
        if (Math.random() >= 0.65) {
            return;
        }

        playGameEmotion(
            bucketStarEmotion.catchStar,
            3500,
            "catchStar",
            () => handleBubblePoke("gameEmotion", "catchStar")
        );
    },

    missStar() {
        if (!isGameMode || isGameFinished) return;

        if (Math.random() >= 0.65) {
            return;
        }

        playGameEmotion(
            bucketStarEmotion.missStar,
            3500,
            "missStar",
            () => handleBubblePoke("gameEmotion", "missStar")
        );
    },

    gameWin() {
        if (!isGameMode || isGameFinished) return;

        isGameFinished = true;

        handleBubblePoke("gameEmotion", "win");
        playGameEmotion(
            bucketStarEmotion.win,
            0,
            "win"
        );
    },

    gameLose() {
        if (!isGameMode || isGameFinished) return;

        isGameFinished = true;

        handleBubblePoke("gameEmotion", "lose");
        playGameEmotion(
            [bucketStarEmotion.lose],
            0,
            "loss"
        );
    },

    gameEnd() {
        exitGameMode();
    }
};

window.lilianaGameController = lilianaGameController;

// ==========================================
// SITTING ANIMATION
// ==========================================

function stopSittingAnimation() {
    if (sittingIntervalId !== null) {
        clearInterval(sittingIntervalId);
        sittingIntervalId = null;
    }

    sittingFrameIndex = 0;
}

function startSittingAnimation() {
    if (isGameMode) return;

    stopSittingAnimation();
    stopStandingAnimation();

    if (
        petState.pose !== "sitting" ||
        petState.isDragging ||
        petState.isSleeping ||
        petState.isWakingUp ||
        petState.interaction !== null ||
        !petState.isVisible ||
        fallAnimationId !== null
    ) {
        return;
    }

    if (!Array.isArray(sittingFrames) || sittingFrames.length === 0) return;

    preloadImages(sittingFrames);
    sittingFrameIndex = 0;

    applyScale(imageScale.sitting);
    applyImageWhenReady(
        sittingFrames[0],
        () => !isGameMode && petState.pose === "sitting" && petState.interaction === null
    );

    if (sittingFrames.length === 1) return;

    sittingIntervalId = setInterval(() => {
        if (
            isGameMode ||
            petState.pose !== "sitting" ||
            petState.interaction !== null ||
            petState.isDragging ||
            petState.isSleeping ||
            petState.isWakingUp ||
            !petState.isVisible
        ) {
            stopSittingAnimation();
            return;
        }

        sittingFrameIndex =
            (sittingFrameIndex + 1) % sittingFrames.length;

        applyScale(imageScale.sitting);
        applyImageWhenReady(
            sittingFrames[sittingFrameIndex],
            () => !isGameMode && petState.pose === "sitting" && petState.interaction === null
        );
    }, 1000);
}

// ==========================================
// SIT DOWN ANIMATION
// ==========================================

const SITDOWN_FRAME_DURATION = 750;
let sitDownFrameTimeoutId = null;

function stopSitDownAnimation() {
    if (sitDownFrameTimeoutId !== null) {
        clearTimeout(sitDownFrameTimeoutId);
        sitDownFrameTimeoutId = null;
    }
}

function playSitDownFrame(index = 0, onComplete = null, retryCount = 0) {
    if (isGameMode) return;

    stopSitDownAnimation();

    if (
        petState.isDragging ||
        !petState.isVisible ||
        !Array.isArray(sitDown) ||
        sitDown.length === 0
    ) {
        return;
    }

    preloadImages(sitDown);

    const safeIndex = Math.max(0, Math.min(index, sitDown.length - 1));
    applyScale(imageScale.sitDown);

    transitionFrameWithLagGuard({
        targetUrl: sitDown[safeIndex],
        shouldApply: () => !isGameMode && !petState.isDragging && petState.isVisible,
        retryCount,
        maxWaitRetries: 2,
        onProceed: (shouldAdvance, nextRetry = 0) => {
            if (!shouldAdvance) {
                sitDownFrameTimeoutId = setTimeout(() => {
                    sitDownFrameTimeoutId = null;
                    playSitDownFrame(safeIndex, onComplete, nextRetry);
                }, SITDOWN_FRAME_DURATION);
                return;
            }

            if (safeIndex >= sitDown.length - 1) {
                if (typeof onComplete === "function") {
                    onComplete();
                }
                return;
            }

            sitDownFrameTimeoutId = setTimeout(() => {
                sitDownFrameTimeoutId = null;
                playSitDownFrame(safeIndex + 1, onComplete, 0);
            }, SITDOWN_FRAME_DURATION);
        }
    });
}

function startSitDown(onComplete = null) {
    if (isGameMode) return false;

    if (
        petState.isWakingUp ||
        petState.isDragging ||
        !petState.isVisible
    ) {
        return false;
    }

    if (
        fallAnimationId !== null ||
        sittingFallTimer !== null ||
        standingTimer !== null ||
        petState.interaction !== null ||
        handWaveIntervalId !== null ||
        tailBrushFrameTimeoutId !== null
    ) {
        resetIdleTimer();
        return false;
    }

    stopStandingAnimation();
    stopWalking();
    stopSittingAnimation();
    stopSittingFall();
    stopStandingTimer();
    stopHandWaveAnimation();
    stopFalling();
    stopInteraction();

    petState.action = "sitDown";
    petState.direction = "idle";

    liliana.className = "pet sitting";
    petVisual.className = "pet sitting";

    preloadImages([
        ...(Array.isArray(petImages.standing) ? petImages.standing : [petImages.standing]),
        ...(Array.isArray(sitDown) ? sitDown : [])
    ]);

    const standFirstFrame = Array.isArray(petImages.standing)
        ? petImages.standing[0]
        : petImages.standing;

    applyScale(imageScale.standing);
    applyImageWhenReady(
        standFirstFrame,
        () => !isGameMode && !petState.isDragging && petState.isVisible && petState.action === "sitDown"
    );
  
    playSitDownFrame(0, onComplete);
    return true;
}

// ==========================================
// TAIL BRUSH
// ==========================================

const TAIL_BRUSH_FRAME_DURATION = 500;
const TAIL_BRUSH_MAX_DURATION = 30000;

let sitUpTimer = null;
let tailBrushFrameTimeoutId = null;
let tailBrushDurationTimeoutId = null;
let brushTailFrameIndex = 0;

function stopBrushTailTimers() {
    if (tailBrushFrameTimeoutId !== null) {
        clearTimeout(tailBrushFrameTimeoutId);
        tailBrushFrameTimeoutId = null;
    }

    if (tailBrushDurationTimeoutId !== null) {
        clearTimeout(tailBrushDurationTimeoutId);
        tailBrushDurationTimeoutId = null;
    }

    if (sitUpTimer !== null) {
        clearTimeout(sitUpTimer);
        sitUpTimer = null;
    }
}

function cancelBrushTailSequence() {
    stopBrushTailTimers();
    petState.isBrushTail = false;

    if (petState.action === "tailBrush" || petState.action === "sitUp") {
        petState.action = null;
    }

    pendingAction = null;
}

function playTailBrushFrame(index = 0, retryCount = 0) {
    if (isGameMode) return;

    if (
        !petState.isBrushTail ||
        petState.isDragging ||
        !petState.isVisible ||
        !Array.isArray(brushTail) ||
        brushTail.length === 0
    ) {
        return;
    }

    clearTimeout(tailBrushFrameTimeoutId);
    tailBrushFrameTimeoutId = null;

    preloadImages(brushTail);

    const normalizedIndex = ((index % brushTail.length) + brushTail.length) % brushTail.length;
    applyScale(imageScale.sittingFall);

    transitionFrameWithLagGuard({
        targetUrl: brushTail[normalizedIndex],
        shouldApply: () => !isGameMode && petState.isBrushTail && !petState.isDragging && petState.isVisible,
        retryCount,
        maxWaitRetries: 3,
        onProceed: (shouldAdvance, nextRetry = 0) => {
            if (!shouldAdvance) {
                tailBrushFrameTimeoutId = setTimeout(() => {
                    playTailBrushFrame(normalizedIndex, nextRetry);
                }, TAIL_BRUSH_FRAME_DURATION);
                return;
            }

            brushTailFrameIndex = normalizedIndex;
            tailBrushFrameTimeoutId = setTimeout(() => {
                playTailBrushFrame(brushTailFrameIndex + 1, 0);
            }, TAIL_BRUSH_FRAME_DURATION);
        }
    });
}

function startTailBrush() {
    if (isGameMode) return;

    if (
        petState.isBrushTail ||
        petState.isSleeping ||
        petState.isWakingUp ||
        petState.isDragging ||
        !petState.isVisible
    ) {
        return;
    }

    if (
        fallAnimationId !== null ||
        sittingFallTimer !== null ||
        standingTimer !== null ||
        petState.interaction !== null ||
        handWaveIntervalId !== null
    ) {
        resetIdleTimer();
        return;
    }

    stopIdleTimer();
    stopStandingAnimation();
    stopSitDownAnimation();
    stopWalking();
    stopSittingAnimation();
    stopSittingFall();
    stopStandingTimer();
    stopHandWaveAnimation();
    stopFalling();
    stopInteraction();
    stopBrushTailTimers();

    preloadImages(brushTail);

    petState.isBrushTail = true;
    petState.action = "tailBrush";
    petState.pose = "sittingFall";
    petState.direction = "idle";

    liliana.className = "pet tailBrush";
    petVisual.className = "pet tailBrush";

    const startedSitDown = startSitDown(() => {
        if (!petState.isBrushTail) return;

        liliana.className = "pet tailBrush";
        petVisual.className = "pet tailBrush";

        playTailBrushFrame(0);
    });

    if (!startedSitDown) {
        playTailBrushFrame(0);
    }

    tailBrushDurationTimeoutId = setTimeout(() => {
        tailBrushDurationTimeoutId = null;
        cancelBrushTail();
    }, TAIL_BRUSH_MAX_DURATION);

    saveLilianaState();
}

function cancelBrushTail() {
    if (!petState.isBrushTail) {
        return;
    }

    stopIdleTimer();
    stopBrushTailTimers();

    petState.isBrushTail = false;
    petState.action = "sitUp";

    stopSittingAnimation();
    stopWalking();
    stopHandWaveAnimation();

    if (!petState.isVisible || petState.isDragging) {
        petState.action = null;
        pendingAction = null;
        return;
    }

    if (!petState.isVisible || petState.isDragging) return;
    applyImageWhenReady(petImages.sitDown, () => !petState.isDragging && petState.isVisible);
    applyScale(imageScale.sittingFall);

    sitUpTimer = setTimeout(() => {
        sitUpTimer = null;

        if (!petState.isVisible || petState.isDragging) {
            petState.action = null;
            pendingAction = null;
            return;
        }

        petState.direction = "idle";
        setPose("standing");
        petState.action = null;

        const action = pendingAction;
        pendingAction = null;

        if (typeof action === "function") {
            action();
        } else {
            resetIdleTimer();
            startWalking();
        }
    }, 1000);
}

// ==========================================
// COMPLIMENT INTERACTION
// ==========================================

let complimentFrameIntervalId = null;
const LILIANA_COMPLIMENT_NORMAL_INTERVAL = 400;
const LILIANA_COMPLIMENT_FRAME_5_INTERVAL = 3000;
let LILIANA_COMPLIMENT_INTERVAL = LILIANA_COMPLIMENT_NORMAL_INTERVAL;

function canCompliment() {
    return (
        !isGameMode &&
        petState.interaction === null &&
        !petState.isSleeping &&
        !petState.isWakingUp &&
        !petState.isDragging &&
        petState.isVisible &&
        handWaveIntervalId === null &&
        handWaveTimeoutId === null
    );
}

function stopComplimentAnimation(autoWalk = false) {
    if (complimentFrameIntervalId !== null) {
        clearInterval(complimentFrameIntervalId);
        clearTimeout(complimentFrameIntervalId);
        complimentFrameIntervalId = null;
    }

    petState.action = null;

    if (autoWalk && canCompliment()) {
        setPose("standing");
        startWalking();
    }
}

function playComplimentFrame(index = 0, isBeautyOrTail, retryCount = 0) {
    if (isGameMode || petState.action !== "happy") return;

    const complimentFrames = isBeautyOrTail === "beauty"
        ? complimentBeauty
        : complimentTail;

    preloadImages(complimentFrames);

    if (index >= complimentFrames.length) {
        stopComplimentAnimation(true);
        return;
    }

    applyScale(imageScale.standing);

    const delay = index === 4
        ? LILIANA_COMPLIMENT_FRAME_5_INTERVAL
        : LILIANA_COMPLIMENT_NORMAL_INTERVAL;

    transitionFrameWithLagGuard({
        targetUrl: complimentFrames[index],
        shouldApply: () => !isGameMode && petState.action === "happy",
        retryCount,
        maxWaitRetries: 3,
        onProceed: (shouldAdvance, nextRetry = 0) => {
            complimentFrameIntervalId = setTimeout(() => {
                complimentFrameIntervalId = null;
                if (shouldAdvance) {
                    playComplimentFrame(index + 1, isBeautyOrTail, 0);
                } else {
                    playComplimentFrame(index, isBeautyOrTail, nextRetry);
                }
            }, delay);
        }
    });
}

function startComplimentAnimation(payload) {
    if (isGameMode) return;

    stopComplimentAnimation(false);
    stopStandingAnimation();
    stopWalking();

    if (!canCompliment()) return;

    const complimentFrames = payload === "beauty"
        ? complimentBeauty
        : complimentTail;
    preloadImages(complimentFrames);

    setPose("standing");

    petState.direction = "idle";

    petState.action = "happy";

    applyScale(imageScale.standing);

    playComplimentFrame(0, payload);
}

// ==========================================
// BUBBLE TEXT INTERACTION
// ==========================================

function updateBubblePosition() {
    if (!bubbleSpeech || !liliana) return;

    const padding = 8;
    const petRect = liliana.getBoundingClientRect();
    const bubbleWidth = bubbleSpeech.offsetWidth || 220;

    const petCenterX = petRect.left + petRect.width / 2;
    const desiredViewportLeft = petCenterX - bubbleWidth / 2;

    const minLeft = padding;
    const maxLeft = Math.max(padding, window.innerWidth - bubbleWidth - padding);

    const clampedViewportLeft = Math.min(Math.max(minLeft, desiredViewportLeft), maxLeft);

    const relativeLeft = clampedViewportLeft - petRect.left;

    bubbleSpeech.style.transform = "none";
    bubbleSpeech.style.left = `${relativeLeft}px`;
}

function playRandomBubbleSound(soundList) {
    if (handWaveIntervalId !== null || handWaveTimeoutId !== null) return;

    if (!Array.isArray(soundList) || soundList.length === 0) return;

    const index = Math.floor(Math.random() * soundList.length);
    const sound = soundList[index];

    if (!sound) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (AudioContextClass) {
        if (!bubbleAudioCtx) {
            bubbleAudioCtx = new AudioContextClass();
            bubbleGainNode = bubbleAudioCtx.createGain();
            bubbleGainNode.connect(bubbleAudioCtx.destination);
        }

        if (bubbleAudioCtx.state === "suspended") {
            bubbleAudioCtx.resume();
        }

        if (!connectedBubbleSounds.has(sound)) {
            const source = bubbleAudioCtx.createMediaElementSource(sound);
            source.connect(bubbleGainNode);
            connectedBubbleSounds.add(sound);
        }

        bubbleGainNode.gain.value = LILI_BUBBLE_CONFIG.soundVolume;
    }

    sound.volume = 1;
    sound.currentTime = 0;
    sound.play()?.catch(() => {});
}

function canBubble() {
    return (
        !isGameMode &&
        !petState.isSleeping &&
        !petState.isDragging &&
        petState.isVisible &&
        fallAnimationId === null
    );
}

function showBubble(quote, gameQuote = false) {
    if (!bubbleSpeech) return;

    if (gameQuote) {
        if (!isGameMode || !petState.isVisible) return;
    } else if (!canBubble()) {
        return;
    }

    clearTimeout(bubbleHideTimer);

    bubbleSpeech.textContent = quote;
    updateBubblePosition();
    bubbleSpeech.style.opacity = "1";

    bubbleHideTimer = setTimeout(() => {
        bubbleSpeech.style.opacity = "0";
        bubbleHideTimer = null;
    }, LILI_BUBBLE_CONFIG.bubbleDurationMs);
}

function resetBubbleState() {
    pokeCount = 0;

    clearTimeout(idleResetTimer);
    clearTimeout(bubbleHideTimer);

    bubbleHideTimer = null;
    idleResetTimer = null;

    bubbleSpeech.style.opacity = "0";
}

let lastBubbleQuote = "";

function pickRandomQuote(list) {
    if (!Array.isArray(list) || list.length === 0) return "";

    if (list.length === 1) {
        lastBubbleQuote = list[0];
        return list[0];
    }

    let quote = list[Math.floor(Math.random() * list.length)];

    if (quote === lastBubbleQuote) {
        const filtered = list.filter((item) => item !== lastBubbleQuote);
        quote = filtered[Math.floor(Math.random() * filtered.length)];
    }

    lastBubbleQuote = quote;
    return quote;
}

function defaultOption(part, option = "default") {
    if (isGameMode) return;

    if (Math.random() >= 0.4) {
        return;
    }

    pokeCount += 1;
    clearTimeout(idleResetTimer);

    idleResetTimer = setTimeout(() => {
        pokeCount = 0;
        idleResetTimer = null;
    }, LILI_BUBBLE_CONFIG.idleResetMs);

    if (pokeCount >= LILI_BUBBLE_CONFIG.pokeThreshold) {
        const quote = pickRandomQuote(LILI_QUOTES_POKE);
        showBubble(quote);
    } else {
        const partQuotes = LILI_QUOTES_BY_PART[part] || LILI_QUOTES_BY_PART.default;
        const quote = pickRandomQuote(partQuotes);
        showBubble(quote);
    }

    if (Math.random() < 0.4 && option !== "hello") {
        playRandomBubbleSound(bubbleSound);
    }
}

function complimentOption(option) {
    if (isGameMode || !option) return;

    pokeCount += 1;
    clearTimeout(idleResetTimer);

    idleResetTimer = setTimeout(() => {
        pokeCount = 0;
        idleResetTimer = null;
    }, LILI_BUBBLE_CONFIG.idleResetMs);

    const quote = pickRandomQuote(LILI_QUOTES_BY_PART.compliment[option]);
    showBubble(quote);
    playRandomBubbleSound(complimentSound);
}

function gameEmotionOption(option) {
    if (!isGameMode || !option) return;

    pokeCount += 1;
    clearTimeout(idleResetTimer);

    idleResetTimer = setTimeout(() => {
        pokeCount = 0;
        idleResetTimer = null;
    }, LILI_BUBBLE_CONFIG.idleResetMs);

    const quote = pickRandomQuote(LILI_QUOTES_BY_PART.gameEmotion.bucketStarGame[option]);
    showBubble(quote, true);
}

function handleBubblePoke(part = "default", option = "default") {
    if (part === "gameEmotion") {
        gameEmotionOption(option);
        return;
    }

    if (isGameMode) return;

    if (part === "default" || option === "click") {
        defaultOption(part, option);
    } else if (part === "compliment") {
        complimentOption(option);
    }
}

// ==========================================
// FALLING
// ==========================================

function stopFalling() {
    if (fallAnimationId !== null) {
        cancelAnimationFrame(fallAnimationId);
        fallAnimationId = null;
    }

    velocityY = 0;
    hitboxes.style.pointerEvents = "auto";
}

function startSittingFall(onComplete) {
    if (isGameMode) return;

    stopSittingFall();
    stopStandingTimer();
    stopHandWaveAnimation();

    setPose("sittingFall");

    hitboxes.style.pointerEvents = "auto";

    sittingFallTimer = setTimeout(() => {
        sittingFallTimer = null;

        if (
            petState.isDragging ||
            petState.pose !== "sittingFall" ||
            !petState.isVisible
        ) {
            return;
        }

        petState.direction = "idle";
        setPose("standing");

        standingTimer = setTimeout(() => {
            standingTimer = null;

            if (
                petState.isDragging ||
                petState.interaction !== null ||
                petState.pose !== "standing" ||
                !petState.isVisible
            ) {
                return;
            }

            if (typeof onComplete === "function") {
                onComplete();
            }
        }, 1000);

    }, 1500);
}

function startFalling() {
    if (isGameMode) return;

    stopStandingAnimation();
    stopFalling();
    stopSittingFall();
    stopHandWaveAnimation();
    cancelBrushTail();
    stopSleepSequence();
    cancelWakeSequence();

    setPose("falling");
    hitboxes.style.pointerEvents = "none";

    const step = () => {
        if (petState.isDragging || !petState.isVisible) {
            fallAnimationId = null;
            return;
        }

        const rect = liliana.getBoundingClientRect();

        const maxTop = Math.max(
            0,
            window.innerHeight - rect.height
        );

        velocityY += GRAVITY;

        let nextTop = rect.top + velocityY;

        if (nextTop >= maxTop) {
            nextTop = maxTop;

            liliana.style.top = `${nextTop}px`;

            stopFalling();

            startSittingFall(() => {
                startWalking();
                resetIdleTimer();
            });

            return;
        }

        liliana.style.top = `${nextTop}px`;

        fallAnimationId = requestAnimationFrame(step);
    };

    fallAnimationId = requestAnimationFrame(step);
}

// ==========================================
// WALKING
// ==========================================

function canWalk() {
    return (
        !isGameMode &&
        !petState.isDragging &&
        !petState.isSleeping &&
        !petState.isWakingUp &&
        fallAnimationId === null &&
        sittingFallTimer === null &&
        standingTimer === null &&
        petState.interaction === null &&
        petState.pose !== "sitting" &&
        petState.pose !== "sittingFall" &&
        handWaveIntervalId === null &&
        handWaveTimeoutId === null &&
        petState.isVisible
    );
}

function stopWalking(nextPose = null) {
    if (walkAnimationId !== null) {
        cancelAnimationFrame(walkAnimationId);
        walkAnimationId = null;
    }

    clearTimeout(walkDecisionTimer);
    walkDecisionTimer = null;

    petState.direction = "idle";

    if (nextPose) {
        setPose(nextPose);
        if (nextPose === "standing") {
            startStandingAnimation();
        }
    }
}

function scheduleNextWalkStep() {
    clearTimeout(walkDecisionTimer);

    walkDecisionTimer = setTimeout(() => {
        if (!canWalk()) return;

        if (Math.random() < WALK_STAND_PAUSE_CHANCE) {
            stopWalking("standing");

            walkDecisionTimer = setTimeout(() => {
                if (!canWalk()) return;
                startWalking();
            }, WALK_STAND_PAUSE_MS);
        } else {
            const directions = ["left", "right"];

            petState.direction =
                directions[Math.floor(Math.random() * directions.length)];

            setPose(petState.direction);

            startWalking();
        }
    }, 8000);
}

function startWalking() {
    if (isGameMode) return;

    stopStandingAnimation();
    stopWalking();

    if (!canWalk()) return;

    if (
        petState.direction !== "left" &&
        petState.direction !== "right"
    ) {
        petState.direction =
            Math.random() < 0.5 ? "left" : "right";
    }

    setPose(petState.direction);

    const currentRect = liliana.getBoundingClientRect();

    liliana.style.transform = "none";
    liliana.style.left = `${currentRect.left}px`;

    scheduleNextWalkStep();

    const step = () => {
        if (
            !canWalk() ||
            (
                petState.direction !== "left" &&
                petState.direction !== "right"
            )
        ) {
            walkAnimationId = null;
            return;
        }

        const rect = liliana.getBoundingClientRect();

        const maxLeft = Math.max(
            0,
            window.innerWidth - rect.width
        );

        const delta =
            petState.direction === "right"
                ? WALK_SPEED
                : -WALK_SPEED;

        let nextLeft = rect.left + delta;

        if (nextLeft <= 0) {
            nextLeft = 0;

            petState.direction = "right";

            setPose("right");

        } else if (nextLeft >= maxLeft) {
            nextLeft = maxLeft;

            petState.direction = "left";

            setPose("left");
        }

        liliana.style.left = `${nextLeft}px`;

        walkAnimationId = requestAnimationFrame(step);
    };

    walkAnimationId = requestAnimationFrame(step);
}

// ==========================================
// AUDIO MANAGER
// ==========================================

const helloAudio = new Audio(
    assetUrlLocal("sound/hello.mp3")
);

helloAudio.volume = 1;

let audioCtx = null;
let gainNode = null;
let isConnected = false;

function ensureAudioGraph() {
    if (isConnected) return;

    const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();

    const audioSource =
        audioCtx.createMediaElementSource(helloAudio);

    gainNode = audioCtx.createGain();

    gainNode.gain.value = 1.2;

    audioSource.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    isConnected = true;
}

function playHelloSound() {
    if (isGameMode) return;

    try {
        ensureAudioGraph();

        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume();
        }

        helloAudio.currentTime = 0;

        const playPromise = helloAudio.play();

        if (
            playPromise &&
            typeof playPromise.catch === "function"
        ) {
            playPromise.catch((err) => {
                console.warn(
                    "Audio playback blocked or failed:",
                    err
                );
            });
        }

    } catch (err) {
        console.warn("Audio error:", err);
    }
}

// ========================================
// HAND WAVE
// ==========================================

function canWaveHand() {
    return (
        !isGameMode &&
        petState.interaction === null &&
        !petState.isSleeping &&
        !petState.isWakingUp &&
        !petState.isDragging &&
        petState.isVisible
    );
}

function stopHandWaveAnimation(autoWalk = false) {
    if (handWaveIntervalId !== null) {
        clearInterval(handWaveIntervalId);
        handWaveIntervalId = null;
    }

    if (handWaveTimeoutId !== null) {
        clearTimeout(handWaveTimeoutId);
        handWaveTimeoutId = null;
    }

    handWaveFrameIndex = 0;

    if (autoWalk && canWaveHand()) {
        petState.action = null;
        setPose("standing");
        startWalking();
    }
}

function startHandWaveAnimation() {
    if (isGameMode) return;

    stopHandWaveAnimation(false);
    stopStandingAnimation();
    stopWalking();

    if (!canWaveHand()) return;

    preloadImages(handWaveFrames);

    setPose("standing");

    petState.direction = "idle";

    petState.action = "hello";

    handWaveFrameIndex = 0;

    applyImageWhenReady(handWaveFrames[0], () => canWaveHand() && petState.action === "hello");

    applyScale(imageScale.standing);

    playHelloSound();

    handWaveIntervalId = setInterval(() => {
        if (!canWaveHand()) {
            stopHandWaveAnimation(false);
            return;
        }

        handWaveFrameIndex =
            (handWaveFrameIndex + 1) % handWaveFrames.length;

        applyImageWhenReady(
            handWaveFrames[handWaveFrameIndex],
            () => canWaveHand() && petState.action === "hello"
        );

        applyScale(imageScale.standing);

    }, HAND_WAVE_FRAME_INTERVAL_MS);

    handWaveTimeoutId = setTimeout(() => {
        stopHandWaveAnimation(true);
    }, HAND_WAVE_DURATION_MS);
}

// ==========================================
// INTERACTION
// ==========================================
let interactionFrameTimer = null;

function clearInteractionTimers() {
    if (interactionTimer) {
        clearTimeout(interactionTimer);
        interactionTimer = null;
    }
    if (interactionFrameTimer) {
        clearInterval(interactionFrameTimer);
        interactionFrameTimer = null;
    }
}

function interact(action) {
    if (isGameMode) return;

    const frames = interactionImages[action];

    if (!Array.isArray(frames) || frames.length === 0) {
        console.error("Unknown interaction:", action);
        return;
    }

    clearInteractionTimers();
    preloadImages(frames);

    stopStandingAnimation();
    stopWalking();
    stopSittingAnimation();
    stopHandWaveAnimation();

    petState.action = "interaction";
    petState.interaction = action;

    let frameIndex = 0;
    let lagRetry = 0;

    applyImageWhenReady(
        frames[0],
        () => !isGameMode && petState.action === "interaction" && petState.interaction === action
    );

    applyScale(imageScale.interaction);

    liliana.classList.add("interacting");
    petVisual.classList.add("interacting");

    const frameIntervalMs = 300;
    if (frames.length > 1) {
        interactionFrameTimer = setInterval(() => {
            if (isGameMode || petState.action !== "interaction" || petState.interaction !== action) {
                clearInterval(interactionFrameTimer);
                interactionFrameTimer = null;
                return;
            }

            const nextIndex = frameIndex + 1;
            if (nextIndex >= frames.length) {
                clearInterval(interactionFrameTimer);
                interactionFrameTimer = null;
                return;
            }

            transitionFrameWithLagGuard({
                targetUrl: frames[nextIndex],
                shouldApply: () => !isGameMode && petState.action === "interaction" && petState.interaction === action,
                retryCount: lagRetry,
                maxWaitRetries: 2,
                onProceed: (shouldAdvance, nextRetry = 0) => {
                    if (shouldAdvance) {
                        frameIndex = nextIndex;
                        lagRetry = 0;
                    } else {
                        lagRetry = nextRetry;
                    }
                }
            });
        }, frameIntervalMs);
    }

    interactionTimer = setTimeout(() => {
        clearInteractionTimers();

        petState.interaction = null;
        petState.action = null;
        petState.direction = "idle";

        liliana.classList.remove("interacting");
        petVisual.classList.remove("interacting");

        setPose("standing");

        resetIdleTimer();
        startWalking();
    }, 4000);
}

function stopInteraction() {
    clearInteractionTimers();

    petState.interaction = null;
    if (petState.action === "interaction") {
        petState.action = null;
    }

    liliana.classList.remove("interacting");
    petVisual.classList.remove("interacting");
}

// ==========================================
// SLEEP MANAGER
// ==========================================

let sleepTimeout = null;

function playSleepFrame(index = 0, retryCount = 0) {
    if (isGameMode) return;

    if (!petState.isSleeping) return;

    preloadImages(sleepFrames);
    applyScale(imageScale.sleep);

    clearTimeout(sleepTimeout);

    sleepTimeout = setTimeout(() => {
        sleepTimeout = null;
        sleepFrameTimeoutId = null;
        wakeFromSleep();
    }, 190000);

    const safeIndex = Math.max(0, Math.min(index, sleepFrames.length - 1));

    transitionFrameWithLagGuard({
        targetUrl: sleepFrames[safeIndex],
        shouldApply: () => !isGameMode && petState.isSleeping,
        retryCount,
        maxWaitRetries: 3,
        onProceed: (shouldAdvance, nextRetry = 0) => {
            if (!shouldAdvance) {
                sleepFrameTimeoutId = setTimeout(() => {
                    sleepFrameTimeoutId = null;
                    playSleepFrame(safeIndex, nextRetry);
                }, SLEEP_FRAME_DURATION);
                return;
            }

            if (safeIndex >= sleepFrames.length - 1) {
                return;
            }

            sleepFrameTimeoutId = setTimeout(() => {
                sleepFrameTimeoutId = null;
                playSleepFrame(safeIndex + 1, 0);
            }, SLEEP_FRAME_DURATION);
        }
    });
}

function startSleeping() {
    if (isGameMode) return;

    if (
        petState.isSleeping ||
        petState.isWakingUp ||
        petState.isDragging ||
        !petState.isVisible
    ) {
        return;
    }

    if (
        fallAnimationId !== null ||
        sittingFallTimer !== null ||
        standingTimer !== null ||
        petState.interaction !== null ||
        handWaveIntervalId !== null
    ) {
        resetIdleTimer();
        return;
    }

    preloadImages(sleepFrames);

    stopStandingAnimation();
    stopWalking();
    stopSittingAnimation();
    stopSittingFall();
    stopStandingTimer();
    stopHandWaveAnimation();
    stopFalling();

    stopInteraction();

    petState.isSleeping = true;
    petState.action = "sleeping";
    petState.pose = "sleeping";
    petState.direction = "idle";

    liliana.className = "pet sleeping";
    petVisual.className = "pet sleeping";

    const startedSitDown = startSitDown(() => {
        if (!petState.isSleeping) return;

        liliana.className = "pet sleeping";
        petVisual.className = "pet sleeping";

        playSleepFrame(0);
    });

    if (!startedSitDown) {
        playSleepFrame(0);
    }

    saveLilianaState();
}

// ==========================================
// WAKE MANAGER
// ==========================================

function playWakingUp(onComplete = () => {}) {
    if (isGameMode) return;

    clearTimeout(wakingUpTimer);
    preloadImages(wakingUpFrames);

    petState.pose = "wakingUp";

    petState.direction = "idle";

    liliana.className = "pet wakingUp";
    petVisual.className = "pet wakingUp";

    applyScale(imageScale.sleep);

    let frameIndex = 0;
    let lagRetry = 0;

    function playFrame() {
        transitionFrameWithLagGuard({
            targetUrl: wakingUpFrames[frameIndex],
            shouldApply: () => !isGameMode && petState.isWakingUp,
            retryCount: lagRetry,
            maxWaitRetries: 2,
            onProceed: (shouldAdvance, nextRetry = 0) => {
                if (!shouldAdvance) {
                    lagRetry = nextRetry;
                    wakingUpTimer = setTimeout(playFrame, 200);
                    return;
                }

                lagRetry = 0;

                if (frameIndex >= wakingUpFrames.length - 1) {
                    wakingUpTimer = setTimeout(() => {
                        wakingUpTimer = null;
                        onComplete();
                    }, 1200);

                    return;
                }

                frameIndex++;

                wakingUpTimer = setTimeout(playFrame, 200);
            }
        });
    }

    playFrame();
}

function wakeFromSleep() {
    if (isGameMode) return;

    if (
        !petState.isSleeping ||
        petState.isWakingUp
    ) {
        return;
    }

    stopIdleTimer();
    stopStandingAnimation();
    stopSleepSequence();
    preloadImages(wakingUpFrames);

    petState.isSleeping = false;
    petState.isWakingUp = true;
    petState.action = "wakingUp";

    stopSittingAnimation();
    stopWalking();
    stopHandWaveAnimation();

    playWakingUp(() => {
        if (!petState.isVisible || petState.isDragging) return;

        petState.direction = "idle";
        setPose("standing");

        wakeTransitionTimer = setTimeout(() => {
            wakeTransitionTimer = null;

            if (!petState.isVisible || petState.isDragging) return;

            petState.isWakingUp = false;
            petState.action = null;

            const action = pendingAction;

            pendingAction = null;

            if (action) {
                action();
            } else {
                resetIdleTimer();
                startWalking();
            }

        }, 700);
    });
}

function cancelWakeSequence() {
    clearTimeout(wakingUpTimer);
    clearTimeout(wakeTransitionTimer);

    wakingUpTimer = null;
    wakeTransitionTimer = null;

    pendingAction = null;

    petState.isWakingUp = false;
}

// ==========================================
// IDLE TIMER
// ==========================================

function resetIdleTimer() {
    stopIdleTimer();

    if (
        isGameMode ||
        petState.isSleeping ||
        petState.isWakingUp ||
        petState.isDragging ||
        !petState.isVisible
    ) {
        return;
    }

    idleTimeoutId = setTimeout(() => {
        if (isGameMode) return;

        if (Math.random() < 0.5) {
            startSleeping();
        } else {
            startTailBrush();
        }
    }, IDLE_SLEEP_DELAY);
}

// ==========================================
// 19. ACTION MANAGER
// ==========================================

const ACTION_CONFIG = {
    click: true,
    toggleSit: true,
    hello: true,
    compliment: true
};

function executeAction(actionName, payload = {}) {
    if (isGameMode) return;

    if (!ACTION_CONFIG[actionName]) return;

    if (
        petState.isDragging ||
        !petState.isVisible
    ) {
        return;
    }

    const run = () => {
        if (
            isGameMode ||
            petState.isDragging ||
            !petState.isVisible ||
            fallAnimationId !== null
        ) {
            return;
        }

        resetIdleTimer();
        stopInteraction();
        stopSittingFall();
        stopStandingTimer();

        switch (actionName) {
            case "click": {
                stopStandingAnimation();
                stopWalking();
                stopSittingAnimation();
                stopHandWaveAnimation();
                handleBubblePoke(payload.action, "click");

                interact(payload.action);

                saveLilianaState();

                break;
            }

            case "toggleSit": {
                stopStandingAnimation();
                stopWalking();
                stopSittingAnimation();
                stopSittingFall();
                stopStandingTimer();

                const nextPose =
                    petState.pose === "sitting"
                        ? "standing"
                        : "sitting";

                petState.direction = "idle";
                petState.action = null;

                if (nextPose === "sitting") {
                    petState.pose = "sitting";
                    applyScale(imageScale.sitting);
                    liliana.className = "pet sitting";
                    petVisual.className = "pet sitting";
                    startSittingAnimation();
                } else {
                    setPose("standing");
                    startStandingAnimation();
                }

                resetIdleTimer();

                saveLilianaState();

                break;
            }

            case "hello": {
                stopStandingAnimation();
                stopWalking();
                stopSittingAnimation();
                stopHandWaveAnimation();

                startHandWaveAnimation();

                resetIdleTimer();
                saveLilianaState();

                break;
            }

            case "compliment": {
                stopStandingAnimation();
                stopWalking();
                stopSittingAnimation();
                stopHandWaveAnimation();

                handleBubblePoke("compliment", payload.option);
                startComplimentAnimation(payload.isBeautyOrTail);

                resetIdleTimer();
                saveLilianaState();

            }
        }
    };

    if (petState.isWakingUp) {
        pendingAction = run;
        return;
    }

    if (petState.isSleeping) {
        pendingAction = run;
        wakeFromSleep();
        return;
    }

    if (petState.isBrushTail) {
        pendingAction = run;
        cancelBrushTail();
        return;
    }

    run();
}

// ==========================================
// POINTER / DRAG
// ==========================================

let isPointerDown = false;

let startX = 0;
let startY = 0;

let offsetX = 0;
let offsetY = 0;

function beginDrag() {
    resetBubbleState();
    stopIdleTimer();
    stopStandingAnimation();
    stopSleepSequence();
    cancelWakeSequence();
    cancelBrushTail();

    stopInteraction();
    stopBrushTailTimers();
    stopSitDownAnimation();
    stopSittingAnimation();
    stopSittingFall();
    stopHandWaveAnimation();
    stopStandingTimer();
    stopWalking();

    petState.isSleeping = false;
    petState.isWakingUp = false;

    clearTimeout(dragResetTimer);
    wasDragged = true;
    petState.isDragging = true;
    petState.action = "drag";

    setPose("dragging");

    const petRect = liliana.getBoundingClientRect();

    liliana.style.transform = "none";
    liliana.style.bottom = "auto";
    liliana.style.left = `${petRect.left}px`;
    liliana.style.top = `${petRect.top}px`;

    liliana.classList.add("dragging");
    petVisual.classList.add("dragging");
}

petVisual.addEventListener("pointerdown", (event) => {
    if (
        event.button !== 0 &&
        event.pointerType === "mouse"
    ) {
        return;
    }

    if (
        isGameMode ||
        !petState.isVisible ||
        isPointerDown
    ) {
        return;
    }

    const visualRect = petVisual.getBoundingClientRect();

    if (
        event.clientX < visualRect.left ||
        event.clientX > visualRect.right ||
        event.clientY < visualRect.top ||
        event.clientY > visualRect.bottom
    ) {
        return;
    }

    const petRect = liliana.getBoundingClientRect();

    isPointerDown = true;

    petState.isDragging = false;

    startX = event.clientX;
    startY = event.clientY;

    offsetX = event.clientX - petRect.left;
    offsetY = event.clientY - petRect.top;

    event.preventDefault();
});

window.addEventListener("pointermove", (event) => {
    if (isGameMode || !isPointerDown) return;

    const moveX = Math.abs(event.clientX - startX);
    const moveY = Math.abs(event.clientY - startY);

    if (
        !petState.isDragging &&
        (
            moveX > DRAG_THRESHOLD ||
            moveY > DRAG_THRESHOLD
        )
    ) {
        beginDrag();
    }

    if (!petState.isDragging) return;

    const petRect = liliana.getBoundingClientRect();

    const maxLeft = Math.max(
        0,
        window.innerWidth - petRect.width
    );

    const maxTop = Math.max(
        0,
        window.innerHeight - petRect.height
    );

    const nextLeft = Math.min(
        Math.max(0, event.clientX - offsetX),
        maxLeft
    );

    const nextTop = Math.min(
        Math.max(0, event.clientY - offsetY),
        maxTop
    );

    liliana.style.left = `${nextLeft}px`;
    liliana.style.top = `${nextTop}px`;
});

function stopDrag() {
    if (isGameMode || !isPointerDown) return;

    isPointerDown = false;

    liliana.classList.remove("dragging");
    petVisual.classList.remove("dragging");

    if (petState.isDragging) {
        petState.isDragging = false;
        petState.action = null;

        saveLilianaState();

        dragResetTimer = setTimeout(() => {
            wasDragged = false;
            dragResetTimer = null;
        }, 300);

        setTimeout(() => {
            if (isGameMode || !petState.isVisible) return;

            stopWalking();

            startFalling();

        }, 0);

    } else {
        resetIdleTimer();
    }
}

window.addEventListener("pointerup", stopDrag);
window.addEventListener("pointercancel", stopDrag);

hitboxes.addEventListener("click", (event) => {
    if (isGameMode) return;

    if (wasDragged || petState.isDragging) {
        event.preventDefault();
        event.stopImmediatePropagation();
    }
}, true);

// ==========================================
// CLICK
// ==========================================

hitboxes.addEventListener("click", (event) => {
    if (isGameMode) return;

    const action = event.target.dataset.action;

    if (!action) return;

    if (petState.isDragging) return;

    executeAction("click", {
        action
    });
});

// ==============================≈===≈=======
// LOCAL MEMORY
// ==≈=======================================

const LILI_STORAGE_KEY = "lilianaState";

function saveLilianaState() {
    if (isGameMode) return;

    if (
        typeof chrome === "undefined" ||
        !chrome.storage ||
        !chrome.storage.local
    ) {
        return;
    }

    const rect = liliana.getBoundingClientRect();

    const payload = {
        left: Math.round(rect.left),
        isSitting: petState.pose === "sitting",
        isVisible: Boolean(petState.isVisible)
    };

    chrome.storage.local.set({ [LILI_STORAGE_KEY]: payload });
}

function applySavedLilianaState(onDone) {
    if (
        typeof chrome === "undefined" ||
        !chrome.storage ||
        !chrome.storage.local
    ) {
        petState.direction = "idle";
        setPose("standing");
        liliana.style.opacity = "1";
        startStandingAnimation();

        if (typeof onDone === "function") onDone(false);

        return;
    }

    chrome.storage.local.get([LILI_STORAGE_KEY], (result) => {
        const saved = result?.[LILI_STORAGE_KEY];

        if (!saved) {
            petState.direction = "idle";
            setPose("standing");
            liliana.style.opacity = "1";
            startStandingAnimation();

            if (typeof onDone === "function") onDone(false);

            return;
        }

        if (typeof saved.left === "number") {
            const rect = liliana.getBoundingClientRect();
            const petWidth = rect.width || 120;
            const maxLeft = Math.max(0, window.innerWidth - petWidth);
            const clampedLeft = Math.min(Math.max(0, saved.left), maxLeft);

            liliana.style.right = "auto";
            liliana.style.transform = "none";
            liliana.style.left = `${clampedLeft}px`;
        }

        if (saved.isVisible === false) {
            petState.isVisible = false;
            liliana.style.display = "none";
            cancelAllAnimations();

            if (typeof onDone === "function") onDone(true);

            return;
        }

        liliana.style.display = "";
        petState.isVisible = true;

        if (saved.isSitting) {
            stopStandingAnimation();
            stopWalking();
            petState.pose = "sitting";
            applyScale(imageScale.sitting);
            liliana.className = "pet sitting";
            petVisual.className = "pet sitting";
            startSittingAnimation();
            resetIdleTimer();
        } else {
            stopWalking();
            petState.direction = "idle";
            setPose("standing");
            startStandingAnimation();
            resetIdleTimer();
        }

        requestAnimationFrame(() => {
            liliana.style.transition = "";
            liliana.style.opacity = "1";
        });

        if (typeof onDone === "function") onDone(true);
    });
}

// ==========================================
// RESIZE
// ==========================================

window.addEventListener("resize", () => {
    if (isGameMode || !petState.isVisible) return;

    const rect = liliana.getBoundingClientRect();

    const maxLeft = Math.max(
        0,
        window.innerWidth - rect.width
    );

    const maxTop = Math.max(
        0,
        window.innerHeight - rect.height
    );

    if (liliana.style.left !== "") {
        const clampedLeft = Math.min(
            Math.max(0, rect.left),
            maxLeft
        );

        liliana.style.left = `${clampedLeft}px`;
    }

    if (liliana.style.top !== "") {
        const clampedTop = Math.min(
            Math.max(0, rect.top),
            maxTop
        );

        liliana.style.top = `${clampedTop}px`;

        if (
            !petState.isDragging &&
            fallAnimationId === null &&
            sittingFallTimer === null &&
            clampedTop < maxTop - 1
        ) {
            stopIdleTimer();
            stopStandingAnimation();
            stopSleepSequence();
            cancelWakeSequence();

            petState.isSleeping = false;

            startFalling();
        }
    }
});

function cancelAllAnimations() {
    resetBubbleState();

    // Idle & Standing
    stopIdleTimer();
    stopStandingAnimation();

    // Walking
    stopWalking();

    // Sitting
    stopSittingAnimation();
    stopSittingFall();
    stopStandingTimer();

    // Sit down
    stopSitDownAnimation();

    // Tail brush
    cancelBrushTailSequence();

    // Sleep
    stopSleepSequence();
    clearTimeout(sleepTimeout);
    sleepTimeout = null;

    // Wake up
    cancelWakeSequence();

    // Compliment
    if (complimentFrameIntervalId !== null) {
        clearTimeout(complimentFrameIntervalId);
        complimentFrameIntervalId = null;
    }

    // Other animations
    stopHandWaveAnimation();
    stopFalling();
    stopInteraction();

    // Clear remaining states
    clearTimeout(dragResetTimer);
    dragResetTimer = null;
    wasDragged = false;

    petState.isDragging = false;
    petState.isSleeping = false;
    petState.isWakingUp = false;
    petState.isBrushTail = false;

    petState.interaction = null;
    petState.action = null;
    petState.direction = "idle";

    pendingAction = null;
}

function summonLiliana() {
    if (isGameMode) return;

    liliana.style.display = "";
    petState.isVisible = true;

    cancelAllAnimations();

    const rect = liliana.getBoundingClientRect();

    const centerLeft = Math.max(
        0,
        (window.innerWidth - rect.width) / 2
    );

    const startTop = Math.max(
        0,
        Math.min(80, window.innerHeight - rect.height)
    );

    liliana.style.transform = "none";
    liliana.style.bottom = "auto";

    liliana.style.left = `${centerLeft}px`;
    liliana.style.top = `${startTop}px`;

    startFalling();
    saveLilianaState();
}

function toggleVisibility() {
    if (isGameMode) return;

    const isHidden = liliana.style.display === "none";

    if (!isHidden) {
        petState.isVisible = false;

        liliana.style.display = "none";

        cancelAllAnimations();

        saveLilianaState();

    } else {
        liliana.style.display = "";

        petState.isVisible = true;

        petState.direction = "idle";
        petState.pose = "standing";

        setPose("standing");

        saveLilianaState();

        resetIdleTimer();
        startStandingAnimation();
    }
}

function openBucketStarGame() {
    if (document.querySelector("#lili-game-host")) return;

    preloadImages([
        ...bucketStarEmotion.win,
        bucketStarEmotion.lose,
        ...bucketStarEmotion.catchStar,
        ...bucketStarEmotion.missStar
    ]);

    const gameHost = document.createElement("div");
    gameHost.id = "lili-game-host";

    const shadow = gameHost.attachShadow({ mode: "open" });

    const gameRoot = document.createElement("section");
    gameRoot.className = "game";
    gameHost.style.position = "fixed";
    gameHost.style.inset = "0";
    gameHost.style.zIndex = "2147483646";

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = chrome.runtime.getURL("liliBucketStarGame/style.css");

    shadow.appendChild(link);
    shadow.appendChild(gameRoot);
    document.body.appendChild(gameHost);

    const game = createBucketStarGame({
        root: gameRoot,
        assetsBase: chrome.runtime.getURL("liliBucketStarGame/assets/"),
        onClose: () => {
            gameHost.remove();
        }
    });
}

if (
    typeof chrome !== "undefined" &&
    chrome.runtime &&
    chrome.runtime.onMessage
) {
    chrome.runtime.onMessage.addListener((msg) => {
        if (!msg?.type || isGameMode) return;

        switch (msg.type) {
            case "LILIANA_TOGGLE_VISIBLE": {
                toggleVisibility();
                break;
            }

            case "LILIANA_SUMMON": {
                summonLiliana();
                break;
            }

            case "LILIANA_TOGGLE_SIT": {
                if (!petState.isVisible) {
                    liliana.style.display = "";
                    petState.isVisible = true;
                }

                if (fallAnimationId !== null || handWaveTimeoutId !== null) return;

                stopFalling();
                stopSittingFall();
                stopStandingTimer();

                executeAction("toggleSit");

                break;
            }

            case "LILIANA_SLEEP_NOW": {
                stopIdleTimer();
                startSleeping();
                break;
            }

            case "LILIANA_BRUSH_TAIL": {
                stopIdleTimer();
                startTailBrush();
                break;
            }

            case "LILIANA_HELLO": {
                if (!petState.isVisible) {
                    liliana.style.display = "";
                    petState.isVisible = true;
                }

                stopFalling();
                stopSittingFall();

                handleBubblePoke("default", "hello");
                executeAction("hello");

                break;
            }

            case "LILIANA_COMPLIMENT_BEAUTY": {
                if (!petState.isVisible) {
                    liliana.style.display = "";
                    petState.isVisible = true;
                }

                stopFalling();
                stopSittingFall();

                executeAction("compliment", {
                    isBeautyOrTail: "beauty",
                    option: "complimentBeauty"
                });

                break;
            }

            case "LILIANA_COMPLIMENT_TAIL": {
                if (!petState.isVisible) {
                    liliana.style.display = "";
                    petState.isVisible = true;
                }

                stopFalling();
                stopSittingFall();

                executeAction("compliment", {
                    isBeautyOrTail: "tail",
                    option: "complimentTail"
                });

                break;
            }
            case "LILIANA_BUCKET_STAR":
                if (!petState.isVisible) {
                    liliana.style.display = "";
                    petState.isVisible = true;
                }

                stopSittingFall();

                openBucketStarGame();

                break;
        }
    });
}

applySavedLilianaState((restored) => {
    if (!restored) resetIdleTimer();
});

}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLiliana);
} else {
    initLiliana();
}
