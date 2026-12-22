
import * as THREE from "https://esm.sh/three@0.160.0";

import { OrbitControls } from
"https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js";


// ==========================================
// 1. เชื่อมต่อ HTML
// ==========================================

const flowerScene = document.getElementById("sunflower-scene");
const container = document.getElementById("sunflower-canvas");

const counter = document.getElementById("flower-counter");
const title = document.getElementById("flower-title");
const description = document.getElementById("flower-description");
const hint = document.getElementById("flower-hint");

const openButton = document.getElementById("open-sunflower-btn");
const resetButton = document.getElementById("flower-restart");
const backButton = document.getElementById("flower-back");


// ==========================================
// 2. ตัวแปรหลัก
// ==========================================

const TOTAL = 9;

let scene;
let camera;
let renderer;
let controls;

let bouquet;
let wrapping;
let ribbon;
let particles;
let floatingPetals;

let flowers = [];

let collected = 0;
let completed = false;
let initialized = false;
let running = false;
let animationId = null;
let assemblyTime = 0;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const dummy = new THREE.Object3D();

const pixelSize = 0.032;

const pixelGeometry = new THREE.BoxGeometry(
    pixelSize,
    pixelSize,
    pixelSize
);

const pixelMaterial = new THREE.MeshStandardMaterial({
    roughness: 0.85,
    metalness: 0.02
});

const stemMaterial = new THREE.MeshStandardMaterial({
    color: 0x41652a,
    roughness: 0.9
});

const stemGeometry = new THREE.CylinderGeometry(
    0.037,
    0.045,
    1,
    8
);

const upVector = new THREE.Vector3(0, 1, 0);

const tiePoint = new THREE.Vector3(
    0,
    -1.45,
    0
);


// ==========================================
// 3. ชุดสี
// ==========================================

const yellowColors = [
    "#FFD447",
    "#F8C52D",
    "#F4B91F",
    "#FFDF65",
    "#EBAA19"
];

const brownColors = [
    "#442713",
    "#58351A",
    "#704720",
    "#825727",
    "#956631"
];

const greenColors = [
    "#355625",
    "#42682C",
    "#527B35",
    "#658E40"
];

const paperColors = [
    "#B89970",
    "#C9A97E",
    "#D9BB90",
    "#E1C49B",
    "#C2A17A"
];

const ribbonColors = [
    "#C96C68",
    "#D77D76",
    "#E69B8E",
    "#B95D59"
];


// ==========================================
// 4. ฟังก์ชันช่วยเหลือ
// ==========================================

function randomColor(colors) {

    return colors[
        Math.floor(Math.random() * colors.length)
    ];

}

function clamp(value, min, max) {

    return Math.max(min, Math.min(max, value));

}

function easeInOut(t) {

    t = clamp(t, 0, 1);

    return t * t * (3 - 2 * t);

}


// ==========================================
// 5. สร้าง Pixel Art แบบสามมิติ
// ==========================================

function makePixels(points) {

    const mesh = new THREE.InstancedMesh(
        pixelGeometry,
        pixelMaterial,
        points.length
    );

    const color = new THREE.Color();

    points.forEach((point, index) => {

        dummy.position.set(
            point.x,
            point.y,
            point.z
        );

        dummy.rotation.set(0, 0, 0);

        dummy.scale.setScalar(
            point.size || 1
        );

        dummy.updateMatrix();

        mesh.setMatrixAt(
            index,
            dummy.matrix
        );

        color.set(point.color);

        mesh.setColorAt(index, color);

    });

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {

        mesh.instanceColor.needsUpdate = true;

    }

    mesh.computeBoundingSphere();

    return mesh;

}


// ==========================================
// 6. สร้างพื้นที่ 3D
// ==========================================

function initScene() {

    scene = new THREE.Scene();

    const width = Math.max(
        container.clientWidth,
        1
    );

    const height = Math.max(
        container.clientHeight,
        1
    );

    camera = new THREE.PerspectiveCamera(
        40,
        width / height,
        0.1,
        100
    );

    camera.position.set(0, 0, 13);

    renderer = new THREE.WebGLRenderer({

        alpha: true,
        antialias: true,
        powerPreference: "high-performance"

    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.75)
    );

    renderer.setSize(width, height);

    renderer.outputColorSpace =
        THREE.SRGBColorSpace;

    renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.2;

    renderer.setClearColor(0x000000, 0);

    container.replaceChildren(
        renderer.domElement
    );

    renderer.domElement.style.touchAction = "none";

    controls = new OrbitControls(
        camera,
        renderer.domElement
    );

    controls.enableDamping = true;
    controls.dampingFactor = 0.065;

    controls.enablePan = false;
    controls.enableRotate = false;
    controls.enableZoom = false;

    controls.minDistance = 4;
    controls.maxDistance = 25;

    controls.minPolarAngle = 0.01;
    controls.maxPolarAngle = Math.PI - 0.01;

    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;


    // ======================================
    // ระบบแสง
    // ======================================

    const ambientLight = new THREE.AmbientLight(
        0xFFF1DA,
        1.6
    );

    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(
        0xFFF0C7,
        2.5
    );

    mainLight.position.set(4, 6, 8);

    scene.add(mainLight);

    const sideLight = new THREE.DirectionalLight(
        0xFFE1A0,
        1.2
    );

    sideLight.position.set(-5, 2, 3);

    scene.add(sideLight);

    const backLight = new THREE.DirectionalLight(
        0xFFFFFF,
        1.8
    );

    backLight.position.set(0, 4, -6);

    scene.add(backLight);


    // ======================================
    // กลุ่มช่อดอกไม้
    // ======================================

    bouquet = new THREE.Group();

    scene.add(bouquet);

    createFlowers();

    createWrapping();

    createRibbon();

    createParticles();

    createFloatingPetals();

    setupPointerEvents();

    window.addEventListener(
        "resize",
        resizeScene
    );

    initialized = true;

}


// ==========================================
// 7. สร้างหัวดอกทานตะวัน
// ==========================================

function createFlowerHead() {

    const head = new THREE.Group();

    const points = [];

    const step = 0.032;


    // ======================================
    // กลีบดอก 2 ชั้น
    // ======================================

    for (let layer = 0; layer < 2; layer++) {

        const petalCount =
            layer === 0 ? 19 : 16;

        const petalLength =
            layer === 0 ? 0.43 : 0.34;

        for (let p = 0; p < petalCount; p++) {

            const angle =
                p / petalCount * Math.PI * 2
                + layer * 0.16;

            for (let u = 0; u <= 1; u += 0.04) {

                const radius =
                    0.26 + u * petalLength;

                const width =
                    Math.pow(
                        Math.sin(Math.PI * u),
                        0.8
                    ) * 0.105;

                for (
                    let v = -width;
                    v <= width;
                    v += step
                ) {

                    const x =
                        Math.cos(angle) * radius
                        - Math.sin(angle) * v;

                    const y =
                        Math.sin(angle) * radius
                        + Math.cos(angle) * v;

                    const z =
                        Math.sin(Math.PI * u) * 0.075
                        - layer * 0.055
                        - Math.abs(v) * 0.2;

                    points.push({

                        x,
                        y,
                        z,

                        color: randomColor(
                            yellowColors
                        )

                    });

                    points.push({

                        x,
                        y,
                        z: z - 0.025,

                        color: "#DDA21C"

                    });

                }

            }

        }

    }


    // ======================================
    // เกสรตรงกลาง
    // ======================================

    for (
        let x = -0.32;
        x <= 0.32;
        x += step
    ) {

        for (
            let y = -0.32;
            y <= 0.32;
            y += step
        ) {

            const radius = Math.hypot(x, y);

            if (radius > 0.32) continue;

            const dome = Math.sqrt(
                Math.max(
                    0,
                    0.32 * 0.32 - radius * radius
                )
            );

            points.push({

                x,
                y,

                z: 0.09 + dome * 0.4,

                color: randomColor(
                    brownColors
                )

            });

            points.push({

                x,
                y,
                z: -0.09,

                color: randomColor(
                    greenColors
                )

            });

        }

    }


    // ======================================
    // รายละเอียดเมล็ดทานตะวัน
    // ======================================

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < 240; i++) {

        const radius =
            Math.sqrt(i / 240) * 0.29;

        const angle = i * goldenAngle;

        points.push({

            x: Math.cos(angle) * radius,

            y: Math.sin(angle) * radius,

            z: 0.13 + (1 - radius / 0.32) * 0.09,

            color: randomColor(brownColors),

            size: 0.75

        });

    }


    head.add(
        makePixels(points)
    );

    return head;

}


// ==========================================
// 8. สร้างใบไม้
// ==========================================

function createLeaf() {

    const points = [];

    for (let u = 0; u <= 1; u += 0.045) {

        const width =
            Math.sin(Math.PI * u) * 0.15;

        for (
            let v = -width;
            v <= width;
            v += 0.032
        ) {

            points.push({

                x: v,

                y: u * 0.55,

                z:
                    Math.sin(Math.PI * u) * 0.08
                    + Math.abs(v) * 0.3,

                color: randomColor(
                    greenColors
                )

            });

        }

        // เส้นกลางใบ

        points.push({

            x: 0,

            y: u * 0.55,

            z:
                Math.sin(Math.PI * u) * 0.08
                + 0.02,

            color: "#87A85A"

        });

    }

    return makePixels(points);

}


// ==========================================
// 9. สร้างก้านดอกไม้
// ==========================================

function createStem() {

    return new THREE.Mesh(
        stemGeometry,
        stemMaterial
    );

}


// ==========================================
// 10. คำนวณก้านจากหัวดอกไปยังจุดผูก
// ==========================================

function updateStem(stem, start, end) {

    const direction = new THREE.Vector3()
        .subVectors(end, start);

    const length = direction.length();

    if (length < 0.0001) {

        stem.visible = false;

        return;

    }

    stem.visible = true;

    stem.position.copy(start)
        .add(end)
        .multiplyScalar(0.5);

    stem.scale.set(
        1,
        length,
        1
    );

    stem.quaternion.setFromUnitVectors(

        upVector,

        direction.normalize()

    );

}


// ==========================================
// 11. สร้างดอกทานตะวันแต่ละดอก
// ==========================================

function createSunflower(index, original, target) {

    const flower = new THREE.Group();

    const head = createFlowerHead();

    flower.add(head);

    const stem = createStem();

    flower.add(stem);

    const leaf1 = createLeaf();

    const leaf2 = createLeaf();

    flower.add(leaf1);
    flower.add(leaf2);


    // ======================================
    // พื้นที่ตรวจจับการคลิก
    // ======================================

    const hitArea = new THREE.Mesh(

        new THREE.SphereGeometry(
            0.72,
            12,
            12
        ),

        new THREE.MeshBasicMaterial({

            transparent: true,
            opacity: 0,
            depthWrite: false

        })

    );

    hitArea.userData.flower = flower;

    head.add(hitArea);


    flower.userData = {

        index,

        head,

        stem,

        leaf1,

        leaf2,

        hitArea,

        original: new THREE.Vector3(
            ...original
        ),

        target: new THREE.Vector3(
            ...target
        ),

        collected: false,

        phase: index * 0.7

    };

    flower.position.copy(
        flower.userData.original
    );

    flower.scale.setScalar(0.68);

    bouquet.add(flower);

    return flower;

}


// ==========================================
// 12. ตำแหน่งดอกไม้ทั้ง 9 ดอก
// ==========================================

function createFlowers() {

    const originals = [

        [-1.8, 1.95, 0],
        [0, 1.95, 0],
        [1.8, 1.95, 0],

        [-1.8, 0.1, 0],
        [0, 0.1, 0],
        [1.8, 0.1, 0],

        [-1.8, -1.75, 0],
        [0, -1.75, 0],
        [1.8, -1.75, 0]

    ];


    // ตำแหน่งเมื่อจัดช่อเสร็จ

    const targets = [

        [-1.05, 1.45, 0.05],
        [0, 2.05, -0.20],
        [1.05, 1.45, 0.05],

        [-0.72, 1.05, 0.85],
        [0, 1.38, 1.02],
        [0.72, 1.05, 0.85],

        [-0.72, 1.60, -0.80],
        [0, 1.75, -1.00],
        [0.72, 1.60, -0.80]

    ];

    originals.forEach((original, index) => {

        const flower = createSunflower(

            index,

            original,

            targets[index]

        );

        flowers.push(flower);

        updateSingleFlower(flower);

    });

}


// ==========================================
// 13. จัดตำแหน่งก้านและใบไม้
// ==========================================

function updateSingleFlower(flower) {

    const data = flower.userData;

    const head = data.head;

    const stem = data.stem;

    const leaf1 = data.leaf1;

    const leaf2 = data.leaf2;

    const stemStart = new THREE.Vector3(
        0,
        -0.12,
        -0.08
    );

    const stemEnd = new THREE.Vector3();


    if (completed) {

        // แปลงจุดผูกโบว์ให้อยู่ในพิกัดของดอกไม้
        // เพื่อให้ก้านทุกดอกมารวมกันจริง

        const scale = Math.max(
            flower.scale.x,
            0.001
        );

        stemEnd.copy(tiePoint)
            .sub(flower.position)
            .divideScalar(scale);

        const progress = easeInOut(
            (performance.now() - assemblyTime) / 900
        );

        const initialEnd = new THREE.Vector3(
            0,
            -1.65,
            -0.08
        );

        stemEnd.lerpVectors(
            initialEnd,
            stemEnd,
            progress
        );

        // ลดขนาดใบเมื่อเข้าช่อ
        // ป้องกันใบไม้ทะลุกระดาษ

        leaf1.scale.setScalar(
            1 - progress * 0.6
        );

        leaf2.scale.setScalar(
            1 - progress * 0.65
        );

    } else {

        stemEnd.set(
            0,
            -1.65,
            -0.08
        );

        leaf1.scale.setScalar(1);
        leaf2.scale.setScalar(1);

    }


    // ปรับก้านให้เชื่อมถึงจุดผูก

    updateStem(
        stem,
        stemStart,
        stemEnd
    );


    // ใบไม้ติดอยู่บนแนวก้าน

    leaf1.position.lerpVectors(

        stemStart,

        stemEnd,

        completed ? 0.16 : 0.40

    );

    leaf2.position.lerpVectors(

        stemStart,

        stemEnd,

        completed ? 0.23 : 0.65

    );

    leaf1.rotation.set(
        0.25,
        0.25,
        0.9
    );

    leaf2.rotation.set(
        -0.15,
        -0.25,
        -0.95
    );


    // เมื่ออยู่ในช่อให้ใบหันเข้าด้านใน

    if (completed) {

        const inward = Math.atan2(

            -flower.position.x,

            -flower.position.z

        );

        leaf1.rotation.y = inward;

        leaf2.rotation.y = inward + 0.5;

    }

}


// ==========================================
// 14. สร้างกระดาษห่อช่อดอกไม้
// ==========================================

function createWrapping() {

    wrapping = new THREE.Group();

    const points = [];

    const TAU = Math.PI * 2;


    // ======================================
    // กระดาษห่อส่วนบน
    // ======================================

    for (let t = 0; t <= 1; t += 0.012) {

        for (
            let angle = 0;
            angle < TAU;
            angle += 0.018
        ) {

            const front =
                (Math.sin(angle) + 1) / 2;

            // ปากกระดาษกว้าง
            // ด้านล่างแคบเข้าหาจุดผูกโบว์

            const baseRadius =
                0.31 + t * 1.52;

            const folds =
                Math.sin(angle * 7) * 0.07 * t;

            const radius =
                baseRadius + folds;

            const topHeight =
                1.18 - front * 0.42;

            const y =
                -1.45 +
                t * (topHeight + 1.45);

            points.push({

                x: Math.cos(angle) * radius,

                y,

                z: Math.sin(angle) * radius,

                color: randomColor(
                    paperColors
                )

            });

        }

    }


    // ======================================
    // กระดาษด้านในอีกหนึ่งชั้น
    // ======================================

    for (let t = 0; t <= 1; t += 0.018) {

        for (
            let angle = 0;
            angle < TAU;
            angle += 0.024
        ) {

            const radius =
                0.29 + t * 1.37;

            const front =
                (Math.sin(angle) + 1) / 2;

            const topHeight =
                1.06 - front * 0.38;

            points.push({

                x: Math.cos(angle) * radius,

                y:
                    -1.43 +
                    t * (topHeight + 1.43),

                z: Math.sin(angle) * radius,

                color: "#DCC39D"

            });

        }

    }


    // ======================================
    // ขอบกระดาษด้านบน
    // ======================================

    for (
        let angle = 0;
        angle < TAU;
        angle += 0.012
    ) {

        const radius =
            1.83 +
            Math.sin(angle * 7) * 0.07;

        const front =
            (Math.sin(angle) + 1) / 2;

        const y =
            1.18 - front * 0.42;

        points.push({

            x: Math.cos(angle) * radius,

            y,

            z: Math.sin(angle) * radius,

            color: "#EBD2AD",

            size: 1.15

        });

    }


    // ======================================
    // กระดาษส่วนด้ามจับ
    // ======================================

    for (let t = 0; t <= 1; t += 0.018) {

        for (
            let angle = 0;
            angle < TAU;
            angle += 0.035
        ) {

            const radius =
                0.31 +
                Math.sin(t * Math.PI * 0.8)
                * 0.29;

            const fold =
                Math.sin(angle * 8) * 0.025;

            points.push({

                x:
                    Math.cos(angle)
                    * (radius + fold),

                y:
                    -1.45 - t * 1.0,

                z:
                    Math.sin(angle)
                    * (radius + fold),

                color: randomColor(
                    paperColors
                )

            });

        }

    }


    // ปิดฐานกระดาษด้านล่าง

    for (
        let x = -0.48;
        x <= 0.48;
        x += 0.032
    ) {

        for (
            let z = -0.48;
            z <= 0.48;
            z += 0.032
        ) {

            if (Math.hypot(x, z) > 0.48) {

                continue;

            }

            points.push({

                x,

                y: -2.45,

                z,

                color: "#C5A67C"

            });

        }

    }


    wrapping.add(
        makePixels(points)
    );

    wrapping.visible = false;

    wrapping.scale.setScalar(0.001);

    bouquet.add(wrapping);

}


// ==========================================
// 15. สร้างโบว์ผูกช่อดอกไม้
// ==========================================

function createRibbon() {

    ribbon = new THREE.Group();

    const points = [];

    const TAU = Math.PI * 2;


    // ======================================
    // ริบบิ้นพันรอบช่อ
    // ======================================

    for (
        let angle = 0;
        angle < TAU;
        angle += 0.035
    ) {

        for (
            let y = -1.55;
            y <= -1.35;
            y += 0.025
        ) {

            points.push({

                x: Math.cos(angle) * 0.36,

                y,

                z: Math.sin(angle) * 0.36,

                color: randomColor(
                    ribbonColors
                )

            });

        }

    }


    // ======================================
    // ห่วงโบว์ซ้ายและขวา
    // ======================================

    for (const side of [-1, 1]) {

        for (
            let angle = 0;
            angle < TAU;
            angle += 0.035
        ) {

            for (
                let w = -0.07;
                w <= 0.07;
                w += 0.025
            ) {

                const x =
                    side * (
                        0.40 +
                        Math.cos(angle) * 0.39
                    );

                const y =
                    -1.43 +
                    Math.sin(angle) * 0.20
                    + w;

                const z =
                    0.40 +
                    Math.sin(angle) * 0.06;

                points.push({

                    x,
                    y,
                    z,

                    color: randomColor(
                        ribbonColors
                    )

                });

            }

        }


        // ==================================
        // ปลายริบบิ้นห้อยลง
        // ==================================

        for (let t = 0; t <= 1; t += 0.025) {

            for (
                let w = -0.085;
                w <= 0.085;
                w += 0.025
            ) {

                points.push({

                    x:
                        side * (
                            t * 0.43 +
                            Math.sin(t * Math.PI) * 0.06
                        ) + w,

                    y:
                        -1.46 - t * 0.85,

                    z:
                        0.40 +
                        Math.sin(t * Math.PI) * 0.12,

                    color: randomColor(
                        ribbonColors
                    )

                });

            }

        }

    }


    // ======================================
    // ปมตรงกลางโบว์
    // ======================================

    for (
        let x = -0.13;
        x <= 0.13;
        x += 0.025
    ) {

        for (
            let y = -0.10;
            y <= 0.10;
            y += 0.025
        ) {

            for (
                let z = 0.40;
                z <= 0.50;
                z += 0.025
            ) {

                points.push({

                    x,

                    y: -1.43 + y,

                    z,

                    color: randomColor(
                        ribbonColors
                    )

                });

            }

        }

    }

    ribbon.add(
        makePixels(points)
    );

    ribbon.visible = false;

    ribbon.scale.setScalar(0.001);

    bouquet.add(ribbon);

}


// ==========================================
// 16. สร้างอนุภาคแสงสีทอง
// ==========================================

function createParticles() {

    const positions = [];

    for (let i = 0; i < 220; i++) {

        positions.push(

            (Math.random() - 0.5) * 14,

            (Math.random() - 0.5) * 12,

            (Math.random() - 0.5) * 10

        );

    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(

        "position",

        new THREE.Float32BufferAttribute(
            positions,
            3
        )

    );

    const material = new THREE.PointsMaterial({

        color: 0xFFD477,

        size: 0.035,

        transparent: true,

        opacity: 0.8,

        blending: THREE.AdditiveBlending,

        depthWrite: false

    });

    particles = new THREE.Points(

        geometry,

        material

    );

    scene.add(particles);

}


// ==========================================
// 17. กลีบดอกไม้ลอยรอบช่อ
// ==========================================

function createFloatingPetals() {

    floatingPetals = new THREE.Group();

    const geometry = new THREE.BoxGeometry(

        0.075,

        0.12,

        0.025

    );

    const material = new THREE.MeshStandardMaterial({

        color: 0xEFC15B,

        roughness: 0.8

    });

    for (let i = 0; i < 45; i++) {

        const petal = new THREE.Mesh(

            geometry,

            material

        );

        petal.userData = {

            angle: Math.random() * Math.PI * 2,

            radius: 2.3 + Math.random() * 2,

            height: (Math.random() - 0.5) * 7,

            speed: 0.15 + Math.random() * 0.2,

            phase: Math.random() * 10

        };

        floatingPetals.add(petal);

    }

    floatingPetals.visible = false;

    scene.add(floatingPetals);

}


// ==========================================
// 18. ตรวจจับการคลิกและสัมผัส
// ==========================================

function setupPointerEvents() {

    let startX = 0;
    let startY = 0;

    renderer.domElement.addEventListener(

        "pointerdown",

        event => {

            startX = event.clientX;

            startY = event.clientY;

        }

    );

    renderer.domElement.addEventListener(

        "pointerup",

        event => {

            const distance = Math.hypot(

                event.clientX - startX,

                event.clientY - startY

            );

            if (distance < 10) {

                selectFlower(event);

            }

        }

    );

}


// ==========================================
// 19. ระบบเก็บดอกไม้
// ==========================================

function selectFlower(event) {

    if (completed) return;

    const rect =
        renderer.domElement.getBoundingClientRect();

    pointer.x =

        (
            (event.clientX - rect.left)
            / rect.width
        ) * 2 - 1;

    pointer.y =

        -(
            (event.clientY - rect.top)
            / rect.height
        ) * 2 + 1;

    raycaster.setFromCamera(

        pointer,

        camera

    );

    const available = flowers

        .filter(
            flower => !flower.userData.collected
        )

        .map(
            flower => flower.userData.hitArea
        );

    const hits = raycaster.intersectObjects(

        available,

        false

    );

    if (!hits.length) return;

    const flower =
        hits[0].object.userData.flower;

    if (flower.userData.collected) return;

    flower.userData.collected = true;

    collected++;

    counter.textContent =
        `${collected} / ${TOTAL}`;

    hint.textContent =
        `เก็บดอกทานตะวันได้แล้ว ${collected} ดอก 🌻`;

    if (collected === TOTAL) {

        beginAssembly();

    }

}


// ==========================================
// 20. เริ่มจัดช่อดอกไม้
// ==========================================

function beginAssembly() {

    completed = true;

    assemblyTime = performance.now();

    title.textContent =
        "ดอกไม้ทั้งหมดนี้สำหรับคุณ 🌻";

    description.textContent =
        "กำลังจัดดอกไม้ให้เป็นช่อ...";

    hint.textContent =
        "รอรับช่อดอกไม้สักครู่นะ";

    flowers.forEach(flower => {

        flower.userData.assemblyStart =
            flower.position.clone();

        flower.userData.assemblyScale =
            flower.scale.x;

    });

}


// ==========================================
// 21. Animation หลัก
// ==========================================

function animate() {

    if (!running) return;

    animationId =
        requestAnimationFrame(animate);

    const now = performance.now();

    const time = now * 0.001;


    // ======================================
    // Animation ดอกไม้
    // ======================================

    flowers.forEach((flower, index) => {

        const data = flower.userData;


        if (completed) {

            const elapsed =
                now - assemblyTime;

            const progress = easeInOut(

                elapsed / 1500

            );


            // เคลื่อนหัวดอกเข้าตำแหน่งช่อ

            flower.position.lerpVectors(

                data.assemblyStart,

                data.target,

                progress

            );


            // ขยายดอกกลับมา
            // โดยไม่ยืดรูปร่างกลีบดอก

            const size = THREE.MathUtils.lerp(

                data.assemblyScale,

                0.88,

                progress

            );

            flower.scale.setScalar(size);


            // หันหัวดอกไม้ตามตำแหน่งรอบช่อ

            let targetAngle = 0;

            if (index >= 6) {

                targetAngle =
                    Math.PI + data.target.x * 0.25;

            } else {

                targetAngle =
                    data.target.x * 0.35;

            }

            data.head.rotation.y +=

                (
                    targetAngle -
                    data.head.rotation.y
                ) * 0.06;

            data.head.rotation.z +=

                (
                    -data.target.x * 0.12 -
                    data.head.rotation.z
                ) * 0.06;


        } else if (data.collected) {


            // ดอกไม้ที่เก็บแล้วค่อย ๆ หายไป

            const size = THREE.MathUtils.lerp(

                flower.scale.x,

                0.001,

                0.12

            );

            flower.scale.setScalar(size);


        } else {


            // ดอกไม้ลอยขึ้นลง

            flower.position.y =

                data.original.y +

                Math.sin(
                    time * 1.6 + data.phase
                ) * 0.065;

            data.head.rotation.y =

                Math.sin(
                    time + data.phase
                ) * 0.12;

        }


        // ปรับก้านให้สัมพันธ์กับตำแหน่งดอก

        updateSingleFlower(flower);

    });


    // ======================================
    // Animation กระดาษห่อและโบว์
    // ======================================

    if (completed) {

        const elapsed =
            now - assemblyTime;


        // กระดาษห่อปรากฏหลังจัดก้านเสร็จ

        if (elapsed > 1450) {

            wrapping.visible = true;

            const progress = easeInOut(

                (elapsed - 1450) / 850

            );

            wrapping.scale.setScalar(

                Math.max(0.001, progress)

            );

        }


        // โบว์ปรากฏหลังห่อกระดาษ

        if (elapsed > 2150) {

            ribbon.visible = true;

            const progress = easeInOut(

                (elapsed - 2150) / 650

            );

            ribbon.scale.setScalar(

                Math.max(0.001, progress)

            );

        }


        // เมื่อจัดช่อเสร็จสมบูรณ์

        if (elapsed >= 2900) {

            controls.enableRotate = true;

            controls.enableZoom = true;

            floatingPetals.visible = true;

            description.textContent =
                "ช่อดอกทานตะวันสำหรับคุณ";

            hint.textContent =
                "ลากเพื่อหมุน 360° • ซูมเพื่อดูรายละเอียด";

            resetButton.style.display =
                "inline-block";


            // ลอยขึ้นลงเบา ๆ

            bouquet.position.y =

                Math.sin(time * 1.1) * 0.035;

        }

    }


    // ======================================
    // Animation อนุภาคแสง
    // ======================================

    particles.rotation.y += 0.001;

    particles.rotation.z += 0.0003;


    // ======================================
    // Animation กลีบดอกไม้ลอย
    // ======================================

    if (floatingPetals.visible) {

        floatingPetals.children.forEach(petal => {

            const data = petal.userData;

            const angle =
                data.angle + time * data.speed;

            petal.position.x =

                Math.cos(angle) * data.radius;

            petal.position.z =

                Math.sin(angle) * data.radius;

            petal.position.y =

                data.height +

                Math.sin(
                    time * 0.7 + data.phase
                ) * 0.45;

            petal.rotation.x += 0.008;

            petal.rotation.y += 0.012;

        });

    }

    controls.update();

    renderer.render(

        scene,

        camera

    );

}


// ==========================================
// 22. ปรับขนาดตามหน้าจอ
// ==========================================

function resizeScene() {

    if (!initialized) return;

    const width = container.clientWidth;

    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;

    camera.fov = THREE.MathUtils.radToDeg(

        2 * Math.atan(

            Math.tan(
                THREE.MathUtils.degToRad(20)
            )

            / Math.min(camera.aspect, 1)

        )

    );

    camera.updateProjectionMatrix();

    renderer.setSize(

        width,

        height

    );

}


// ==========================================
// 23. รีเซ็ตดอกไม้ทั้งหมด
// ==========================================

function resetFlowers() {

    collected = 0;

    completed = false;

    assemblyTime = 0;

    counter.textContent = "0 / 9";

    title.textContent =
        "มีดอกไม้มาให้คุณด้วยนะ 🌻";

    description.textContent =
        "แตะดอกทานตะวันให้ครบทุกดอก";

    hint.textContent =
        "แตะดอกไม้เพื่อเก็บสะสม";

    resetButton.style.display = "none";


    // รีเซ็ตช่อ

    bouquet.position.set(0, 0, 0);

    bouquet.rotation.set(0, 0, 0);


    // ซ่อนกระดาษ

    wrapping.visible = false;

    wrapping.scale.setScalar(0.001);


    // ซ่อนโบว์

    ribbon.visible = false;

    ribbon.scale.setScalar(0.001);


    // ซ่อนกลีบดอกไม้ลอย

    floatingPetals.visible = false;


    // คืนดอกไม้ทั้งหมด

    flowers.forEach(flower => {

        const data = flower.userData;

        data.collected = false;

        flower.position.copy(
            data.original
        );

        flower.scale.setScalar(0.68);

        flower.rotation.set(0, 0, 0);

        data.head.rotation.set(0, 0, 0);

        updateSingleFlower(flower);

    });


    // รีเซ็ตกล้อง

    controls.enableRotate = false;

    controls.enableZoom = false;

    camera.position.set(

        0,

        0,

        13

    );

    controls.target.set(0, 0, 0);

    controls.update();

}


// ==========================================
// 24. เปิดหน้าดอกทานตะวัน
// ==========================================

function openFlowerScene() {

    flowerScene.classList.add(

        "flower-active"

    );

    flowerScene.scrollTop = 0;

    requestAnimationFrame(() => {

        if (!flowerScene.classList.contains(
            "flower-active"
        )) return;

        try {

            if (!initialized) {

                initScene();

            }

            resetFlowers();

            resizeScene();

            if (!running) {

                running = true;

                animate();

            }

        } catch (error) {

            console.error(

                "Sunflower 3D Error:",

                error

            );

            hint.textContent =
                "ไม่สามารถโหลดโมเดล 3D ได้ กรุณารีเฟรชหน้าเว็บ";

        }

    });

}


// ==========================================
// 25. ปิดหน้าดอกทานตะวัน
// ==========================================

function closeFlowerScene() {

    flowerScene.classList.remove(

        "flower-active"

    );

    running = false;

    if (animationId !== null) {

        cancelAnimationFrame(

            animationId

        );

        animationId = null;

    }

}


// ==========================================
// 26. เชื่อมต่อปุ่ม
// ==========================================

if (openButton) {

    openButton.addEventListener(

        "click",

        openFlowerScene

    );

}

if (resetButton) {

    resetButton.addEventListener(

        "click",

        () => {

            if (initialized) {

                resetFlowers();

            }

        }

    );

}

if (backButton) {

    backButton.addEventListener(

        "click",

        closeFlowerScene

    );

}


// ==========================================
// 27. ตรวจสอบสถานะ
// ==========================================

console.log(

    "🌻 Sunflower 3D Bouquet Loaded Successfully"

);
// ==========================================
// 43. ข้อความ For You หลังจัดช่อเสร็จ
// ==========================================

const forYouStyle = document.createElement("style");

forYouStyle.textContent = `

    #flower-for-you {

        display: none;
        text-align: center;
        font-family: Georgia, serif;
        font-style: italic;
        font-size: clamp(42px, 8vw, 85px);
        font-weight: 400;
        letter-spacing: 4px;
        color: #FFE4A3;
        margin: 10px auto;

        text-shadow:
            0 0 10px rgba(255, 215, 120, 0.6),
            0 0 30px rgba(255, 215, 120, 0.3);

    }

    #flower-for-you.for-you-visible {

        display: block;

        animation:
            forYouAppear 1.8s ease forwards,
            forYouGlow 3s ease-in-out infinite;

    }

    @keyframes forYouAppear {

        from {
            opacity: 0;
            transform: translateY(20px) scale(0.9);
        }

        to {
            opacity: 1;
            transform: translateY(0) scale(1);
        }

    }

    @keyframes forYouGlow {

        0%, 100% {
            text-shadow: 0 0 10px #C8A45C;
        }

        50% {
            text-shadow:
                0 0 20px #FFD580,
                0 0 40px #D9AE53;
        }

    }

    @media (prefers-reduced-motion: reduce) {

        #flower-for-you.for-you-visible {
            animation: none;
        }

    }

`;

document.head.appendChild(forYouStyle);


// สร้างข้อความ For You

const forYouText = document.createElement("div");

forYouText.id = "flower-for-you";

forYouText.textContent = "For You ♡";

container.before(forYouText);

let forYouTimer = null;


// ตรวจสอบเมื่อเก็บดอกไม้ครบ

const forYouObserver = new MutationObserver(() => {

    clearTimeout(forYouTimer);

    if (collected === TOTAL) {

        forYouTimer = setTimeout(() => {

            if (
                completed &&
                flowerScene.classList.contains(
                    "flower-active"
                )
            ) {

                forYouText.classList.add(
                    "for-you-visible"
                );

                title.style.display = "none";

                description.style.display = "none";

                counter.style.display = "none";

                resizeScene();

            }

        }, 3200);

    } else {

        resetForYou();

    }

});

forYouObserver.observe(counter, {

    childList: true,
    characterData: true,
    subtree: true

});


// รีเซ็ตข้อความ

function resetForYou() {

    clearTimeout(forYouTimer);

    forYouText.classList.remove(
        "for-you-visible"
    );

    title.style.display = "";

    description.style.display = "";

    counter.style.display = "";

}


// เชื่อมต่อปุ่มเดิม

resetButton?.addEventListener(
    "click",
    resetForYou
);

backButton?.addEventListener(
    "click",
    resetForYou
);

openButton?.addEventListener(
    "click",
    resetForYou
);

document.getElementById(
    "flower-home-btn"
)?.addEventListener(
    "click",
    resetForYou
);
// ==========================================
// เพิ่มปุ่มกลับหน้าแรกหลังจัดช่อดอกไม้
// ==========================================

(() => {

    // ลบปุ่มเดิมออก หากมีอยู่แล้ว
    document.getElementById("flower-home-btn")?.remove();

    // สร้างปุ่มใหม่
    const homeBtn = document.createElement("button");

    homeBtn.id = "flower-home-btn";
    homeBtn.type = "button";
    homeBtn.textContent = "กลับหน้าแรก ♡";

    // เพิ่มปุ่มด้านล่าง
    const footer = document.querySelector(".flower-footer");

    if (footer) {
        footer.after(homeBtn);
    } else {
        flowerScene.appendChild(homeBtn);
    }

    // ซ่อนปุ่มไว้ก่อน
    homeBtn.style.display = "none";

    // ตรวจสอบว่าข้อความ For You ปรากฏแล้วหรือยัง
    function updateHomeButton() {

        const forYou = document.getElementById(
            "flower-for-you"
        );

        const isFinished =
            completed &&
            collected === TOTAL &&
            flowerScene.classList.contains("flower-active") &&
            forYou?.classList.contains("for-you-visible");

        homeBtn.style.display = isFinished
            ? "block"
            : "none";

    }

    // ตรวจสอบการเปลี่ยนแปลงหน้าดอกไม้
    const homeObserver = new MutationObserver(
        updateHomeButton
    );

    homeObserver.observe(flowerScene, {

        attributes: true,
        attributeFilter: ["class"],
        childList: true,
        subtree: true

    });

    // เมื่อกดกลับหน้าแรก
    homeBtn.addEventListener("click", () => {

        closeFlowerScene();

        window.location.reload();

    });

    updateHomeButton();

})();