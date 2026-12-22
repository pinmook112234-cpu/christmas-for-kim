
// ==============================
// 1. ตั้งค่ารหัสและข้อความอวยพร
// ==============================

const SECRET = "080549";

const GREETING = `ขอให้คริสต์มาสปีนี้เต็มไปด้วยความสุขและรอยยิ้ม
มีตังเก็บเย้อๆๆ ได้ไปในที่ที่อยากไป
กินอิ่มนอนหลับทู้กกกกวัน
วันไหนเจอเรื่องยากๆขอให้ผ่านไปได้ด้วยดี
เหนื่อยก็มีเค้านะ แต่อาจจะได้เหนื่อยกว่าเดิม  ิ ิ
ปีหน้าขอให้มีความสุขทุกช่วงเวลาเลยนะ
ดูแลตัวเองด้วย อย่าทำงานหนักเกินไปพักผ่อนๆเย้อๆ
ไม่อยากให้ป่วย เพราะป่วยมันไม่ดีเลยดูแลไม่ได้หน่ะ ไกลt-t`;

document.getElementById(
    "greeting-message"
).textContent = GREETING;


// ==============================
// 2. เรียกใช้องค์ประกอบ HTML
// ==============================

const scenes = document.querySelectorAll(".scene");

const inputs = Array.from(
    document.querySelectorAll(".password-inputs input")
);

const passwordCard = document.querySelector(
    ".password-card"
);

const errorMessage = document.getElementById(
    "error-message"
);

const unlockBtn = document.getElementById(
    "unlock-btn"
);

const openGiftBtn = document.getElementById(
    "open-gift"
);

const giftHint = document.getElementById(
    "gift-hint"
);

const openLetterBtn = document.getElementById(
    "open-letter"
);

const letterHint = document.getElementById(
    "letter-hint"
);

const restartBtn = document.getElementById(
    "restart-btn"
);

const particles = document.querySelector(
    ".particles"
);

let giftOpening = false;
let letterOpening = false;


// ==============================
// 3. สร้างไฟประดับ
// ==============================

const lightsContainer = document.querySelector(
    ".christmas-lights"
);

const lightColors = [
    "#42FFC1",
    "#FF5477",
    "#FFE184",
    "#D5FFFF"
];

for (let i = 0; i < 8; i++) {

    const wire = document.createElement("div");

    wire.className = "light-wire";

    const bulb = document.createElement("span");

    bulb.className = "bulb";

    bulb.style.setProperty(
        "--light-color",
        lightColors[i % lightColors.length]
    );

    bulb.style.animationDelay = i * 0.35 + "s";

    wire.appendChild(bulb);

    lightsContainer.appendChild(wire);

}


// ==============================
// 4. สร้างหิมะตก
// ==============================

const snowContainer = document.querySelector(
    ".snow-container"
);

const snowCount = 60;

const snowTypes = ["❄", "❅", "❆", "•"];

for (let i = 0; i < snowCount; i++) {

    const snowflake = document.createElement("span");

    snowflake.className = "snowflake";

    snowflake.textContent = snowTypes[
        Math.floor(Math.random() * snowTypes.length)
    ];

    snowflake.style.left =
        Math.random() * 100 + "%";

    snowflake.style.fontSize =
        Math.random() * 12 + 5 + "px";

    snowflake.style.opacity =
        Math.random() * 0.7 + 0.3;

    snowflake.style.animationDuration =
        Math.random() * 7 + 4 + "s";

    snowflake.style.animationDelay =
        -(Math.random() * 10) + "s";

    snowContainer.appendChild(snowflake);

}


// ==============================
// 5. ฟังก์ชันเปลี่ยนหน้า
// ==============================

function showScene(sceneId) {

    scenes.forEach(scene => {

        scene.classList.remove("active");

    });

    const nextScene = document.getElementById(sceneId);

    nextScene.classList.add("active");

    window.scrollTo(0, 0);

}


// ==============================
// 6. ระบบกรอกรหัสลับ 6 หลัก
// ==============================

inputs.forEach((input, index) => {

    input.addEventListener("input", () => {

        // รับเฉพาะตัวเลข

        input.value = input.value
            .replace(/[^0-9]/g, "")
            .slice(0, 1);

        errorMessage.textContent = "";

        // เลื่อนไปช่องถัดไปอัตโนมัติ

        if (
            input.value &&
            index < inputs.length - 1
        ) {

            inputs[index + 1].focus();

        }

    });


    // ควบคุมด้วยแป้นพิมพ์

    input.addEventListener("keydown", event => {

        if (
            event.key === "Backspace" &&
            input.value === "" &&
            index > 0
        ) {

            inputs[index - 1].focus();

        }

        if (
            event.key === "ArrowLeft" &&
            index > 0
        ) {

            event.preventDefault();

            inputs[index - 1].focus();

        }

        if (
            event.key === "ArrowRight" &&
            index < inputs.length - 1
        ) {

            event.preventDefault();

            inputs[index + 1].focus();

        }

        if (event.key === "Enter") {

            checkPassword();

        }

    });


    // รองรับการคัดลอกวางรหัสพร้อมกัน

    input.addEventListener("paste", event => {

        event.preventDefault();

        const pastedText = event.clipboardData
            .getData("text")
            .replace(/[^0-9]/g, "");

        const digits = pastedText
            .slice(0, inputs.length - index)
            .split("");

        digits.forEach((digit, position) => {

            inputs[index + position].value = digit;

        });

        const nextIndex = Math.min(
            index + digits.length,
            inputs.length - 1
        );

        inputs[nextIndex].focus();

        errorMessage.textContent = "";

    });

});


// ==============================
// 7. ตรวจสอบรหัส 080549
// ==============================

function checkPassword() {

    const enteredPassword = inputs
        .map(input => input.value)
        .join("");

    // ตรวจสอบว่ากรอกครบ 6 หลัก

    if (enteredPassword.length !== SECRET.length) {

        errorMessage.textContent =
            "กรอกรหัสให้ครบ 6 หลักก่อนนะ ♡";

        shakePassword();

        const emptyInput = inputs.find(
            input => input.value === ""
        );

        if (emptyInput) {

            emptyInput.focus();

        }

        return;

    }


    // ถ้ารหัสถูกต้อง

    if (enteredPassword === SECRET) {

        errorMessage.textContent = "";

        createParticles(unlockBtn);

        showScene("scene-gift");

    } else {

        // ถ้ารหัสผิด

        errorMessage.textContent =
            "รหัสยังไม่ถูกต้อง ลองอีกครั้งนะ ♡";

        shakePassword();

        inputs.forEach(input => {

            input.value = "";

        });

        inputs[0].focus();

    }

}

unlockBtn.addEventListener(
    "click",
    checkPassword
);


// ==============================
// 8. สั่นกรอบเมื่อรหัสผิด
// ==============================

function shakePassword() {

    passwordCard.classList.remove("shake");

    void passwordCard.offsetWidth;

    passwordCard.classList.add("shake");

}


// ==============================
// 9. เอฟเฟกต์ดาวกระจาย
// ==============================

function createParticles(element) {

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        return;

    }

    const rect = element.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;

    const centerY = rect.top + rect.height / 2;

    const symbols = ["✨", "⭐", "✦", "♡", "❄"];

    for (let i = 0; i < 35; i++) {

        const particle = document.createElement("span");

        particle.className = "particle";

        particle.textContent = symbols[
            Math.floor(Math.random() * symbols.length)
        ];

        particle.style.left = centerX + "px";

        particle.style.top = centerY + "px";

        particle.style.fontSize =
            Math.random() * 18 + 10 + "px";

        const angle = Math.random() * Math.PI * 2;

        const distance = Math.random() * 180 + 50;

        particle.style.setProperty(
            "--x",
            Math.cos(angle) * distance + "px"
        );

        particle.style.setProperty(
            "--y",
            Math.sin(angle) * distance + "px"
        );

        particles.appendChild(particle);

        setTimeout(() => {

            particle.remove();

        }, 1200);

    }

}


// ==============================
// 10. เปิดกล่องของขวัญ
// ==============================

function openGift() {

    if (giftOpening) {

        return;

    }

    giftOpening = true;

    openGiftBtn.classList.add("opening");

    createParticles(openGiftBtn);

    setTimeout(() => {

        showScene("scene-letter");

    }, 850);

}

openGiftBtn.addEventListener(
    "click",
    openGift
);

giftHint.addEventListener(
    "click",
    openGift
);


// ==============================
// 11. เปิดซองจดหมาย
// ==============================

function openLetter() {

    if (letterOpening) {

        return;

    }

    letterOpening = true;

    openLetterBtn.classList.add("reading");

    createParticles(openLetterBtn);

    setTimeout(() => {

        showScene("scene-message");

    }, 650);

}

openLetterBtn.addEventListener(
    "click",
    openLetter
);

letterHint.addEventListener(
    "click",
    openLetter
);


// ==============================
// 12. เปิดของขวัญใหม่อีกครั้ง
// ==============================

restartBtn.addEventListener("click", () => {

    inputs.forEach(input => {

        input.value = "";

    });

    errorMessage.textContent = "";

    openGiftBtn.classList.remove("opening");

    openLetterBtn.classList.remove("reading");

    passwordCard.classList.remove("shake");

    giftOpening = false;

    letterOpening = false;

    particles.replaceChildren();

    showScene("scene-password");

});
