let musicPlayed = false;
let dark = false;

// Check if she typed the correct name
function checkName() {
    const input = document.getElementById("nameInput").value.trim().toLowerCase();
    if (input === "montasir") {
        // Hide overlay with fade
        document.getElementById("nameOverlay").style.opacity = 0;
        setTimeout(() => {
            document.getElementById("nameOverlay").style.display = "none";
        }, 1000);

        // Show video, content, and dark button
        document.getElementById("bgVideo").style.display = "block";
        document.querySelector(".darkToggle").style.display = "block";

        // Show main box with entrance animation
        const box = document.querySelector(".box");
        box.style.display = "block";
        setTimeout(() => {
            box.classList.add("show");
        }, 100);

        // Start music
        startMusic();
        return true;
    } else {
        alert("😏 Hmm... that's not the correct name!");
        return false;
    }
}

function startMusic() {
    if (!musicPlayed) {
        document.getElementById("bgMusic").play();
        musicPlayed = true;
    }
}

function yesClick() {
    document.getElementById("result").innerHTML =
        "💖 13 January was the beginning of our forever, Hridita 💍❤️";
    createHearts();
}

function moveNo() {
    let btn = document.getElementById("noBtn");
    btn.style.position = "absolute";
    btn.style.left = Math.random() * 80 + "vw";
    btn.style.top = Math.random() * 80 + "vh";
}

function toggleDark() {
    dark = !dark;
    document.body.classList.toggle("dark");
}

// Hearts on click YES
function createHearts() {
    for (let i = 0; i < 45; i++) {
        let heart = document.createElement("div");
        heart.className = "bgHeart";
        heart.innerHTML = "❤️";
        heart.style.left = Math.random() * 100 + "vw";
        heart.style.fontSize = (18 + Math.random() * 28) + "px";
        heart.style.animationDuration = (4 + Math.random() * 3) + "s";
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 7000);
    }
}

// Spawn a single floating background heart
function spawnFloatingHeart() {
    let heart = document.createElement("div");
    heart.className = "bgHeart";
    heart.innerHTML = "💖";
    heart.style.left = Math.random() * 100 + "vw";
    heart.style.fontSize = (10 + Math.random() * 20) + "px";
    heart.style.animationDuration = (5 + Math.random() * 5) + "s";
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 10000);
}

// Continuous floating hearts in background
function startFloatingHearts(intervalMs = 500) {
    return setInterval(spawnFloatingHeart, intervalMs);
}

// Auto-start continuous hearts in the browser (not during tests)
if (typeof window !== "undefined" && typeof jest === "undefined") {
    startFloatingHearts();
}

// Test-only helpers and exports (ignored in the browser)
function _resetState() {
    musicPlayed = false;
    dark = false;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        checkName,
        startMusic,
        yesClick,
        moveNo,
        toggleDark,
        createHearts,
        spawnFloatingHeart,
        startFloatingHearts,
        _resetState,
        _getState: () => ({ musicPlayed, dark }),
    };
}
