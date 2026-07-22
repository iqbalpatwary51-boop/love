const fs = require("fs");
const path = require("path");

// Load the real markup from index.html so the tests exercise the same DOM
// structure the page ships with (single source of truth, no fixture drift).
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const bodyInner = html
    .match(/<body>([\s\S]*)<\/body>/)[1]
    .replace(/<script[\s\S]*?<\/script>/g, "");

const lib = require("./script");
const {
    checkName,
    startMusic,
    yesClick,
    moveNo,
    toggleDark,
    createHearts,
    spawnFloatingHeart,
    startFloatingHearts,
    _resetState,
    _getState,
} = lib;

beforeEach(() => {
    document.body.className = "";
    document.body.innerHTML = bodyInner;
    _resetState();
    // jsdom does not implement media playback or alert.
    window.HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue(undefined);
    window.alert = jest.fn();
    jest.spyOn(Math, "random").mockReturnValue(0.5);
    jest.useFakeTimers();
});

afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    Math.random.mockRestore();
    jest.clearAllMocks();
});

describe("checkName", () => {
    test("reveals content and starts music when the correct name is entered", () => {
        document.getElementById("nameInput").value = "Montasir"; // case/spacing tolerant

        const result = checkName();

        expect(result).toBe(true);
        expect(window.alert).not.toHaveBeenCalled();
        expect(document.getElementById("nameOverlay").style.opacity).toBe("0");
        expect(document.getElementById("bgVideo").style.display).toBe("block");
        expect(document.querySelector(".darkToggle").style.display).toBe("block");
        expect(document.querySelector(".box").style.display).toBe("block");
        expect(_getState().musicPlayed).toBe(true);
        expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    });

    test("trims and lowercases input before comparing", () => {
        document.getElementById("nameInput").value = "   MONTASIR   ";
        expect(checkName()).toBe(true);
    });

    test("delayed timers hide the overlay and animate the box in", () => {
        document.getElementById("nameInput").value = "montasir";
        checkName();

        expect(document.getElementById("nameOverlay").style.display).not.toBe("none");
        expect(document.querySelector(".box").classList.contains("show")).toBe(false);

        jest.advanceTimersByTime(1000);

        expect(document.getElementById("nameOverlay").style.display).toBe("none");
        expect(document.querySelector(".box").classList.contains("show")).toBe(true);
    });

    test("alerts and reveals nothing when the name is wrong", () => {
        document.getElementById("nameInput").value = "someone";

        const result = checkName();

        expect(result).toBe(false);
        expect(window.alert).toHaveBeenCalledTimes(1);
        expect(document.getElementById("bgVideo").style.display).toBe("");
        expect(_getState().musicPlayed).toBe(false);
    });
});

describe("startMusic", () => {
    test("plays music only once across multiple calls", () => {
        startMusic();
        startMusic();

        expect(_getState().musicPlayed).toBe(true);
        expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    });
});

describe("yesClick", () => {
    test("sets the result message and spawns 45 hearts", () => {
        yesClick();

        expect(document.getElementById("result").innerHTML).toContain("forever");
        expect(document.querySelectorAll(".bgHeart").length).toBe(45);
    });
});

describe("moveNo", () => {
    test("repositions the NO button absolutely using randomized coordinates", () => {
        moveNo();

        const btn = document.getElementById("noBtn");
        expect(btn.style.position).toBe("absolute");
        // Math.random mocked to 0.5 => 0.5 * 80 = 40
        expect(btn.style.left).toBe("40vw");
        expect(btn.style.top).toBe("40vh");
    });
});

describe("toggleDark", () => {
    test("toggles the body dark class and internal state", () => {
        expect(_getState().dark).toBe(false);

        toggleDark();
        expect(_getState().dark).toBe(true);
        expect(document.body.classList.contains("dark")).toBe(true);

        toggleDark();
        expect(_getState().dark).toBe(false);
        expect(document.body.classList.contains("dark")).toBe(false);
    });
});

describe("createHearts", () => {
    test("appends 45 hearts that are removed after 7s", () => {
        createHearts();
        expect(document.querySelectorAll(".bgHeart").length).toBe(45);

        jest.advanceTimersByTime(7000);
        expect(document.querySelectorAll(".bgHeart").length).toBe(0);
    });

    test("each heart carries the expected content and styling", () => {
        createHearts();
        const heart = document.querySelector(".bgHeart");
        expect(heart.innerHTML).toBe("❤️");
        expect(heart.style.left).toBe("50vw"); // 0.5 * 100
    });
});

describe("spawnFloatingHeart", () => {
    test("adds a single floating heart removed after 10s", () => {
        spawnFloatingHeart();
        expect(document.querySelectorAll(".bgHeart").length).toBe(1);
        expect(document.querySelector(".bgHeart").innerHTML).toBe("💖");

        jest.advanceTimersByTime(10000);
        expect(document.querySelectorAll(".bgHeart").length).toBe(0);
    });
});

describe("startFloatingHearts", () => {
    test("spawns hearts on the given interval and returns a timer id", () => {
        const id = startFloatingHearts(500);
        expect(id).toBeDefined();

        jest.advanceTimersByTime(1500);
        expect(document.querySelectorAll(".bgHeart").length).toBe(3);

        clearInterval(id);
    });
});
