import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/addons/postprocessing/AfterimagePass.js';

// ========== INIT ==========
const canvas = document.getElementById('canvas3d');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);
scene.fog = new THREE.FogExp2(0x1a1a2e, 0.003);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.set(8, 6, 8);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(canvas.clientWidth, canvas.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1;

// Post Processing
let composer, bloomPass;
function initComposer() {
    composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.3, 0.4, 0.85);
    bloomPass.threshold = 0.1;
    bloomPass.strength = 0.5;
    bloomPass.radius = 0.5;
    composer.addPass(bloomPass);
}
initComposer();

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.rotateSpeed = 1.5;
controls.zoomSpeed = 1.2;
controls.panSpeed = 0.8;

// ========== HELPERS ==========
const gridHelper = new THREE.GridHelper(30, 30, 0x555555, 0x333333);
gridHelper.position.y = -0.5;
scene.add(gridHelper);

const axesHelper = new THREE.AxesHelper(8);
axesHelper.visible = false;
scene.add(axesHelper);

// ========== LIGHTING SYSTEM ==========
const ambientLight = new THREE.AmbientLight(0x404060);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
mainLight.position.set(5, 10, 7);
mainLight.castShadow = true;
mainLight.receiveShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
mainLight.shadow.camera.near = 0.5;
mainLight.shadow.camera.far = 20;
mainLight.shadow.camera.left = -10;
mainLight.shadow.camera.right = 10;
mainLight.shadow.camera.top = 10;
mainLight.shadow.camera.bottom = -10;
scene.add(mainLight);

const fillLight = new THREE.PointLight(0x4466cc, 0.4);
fillLight.position.set(-3, 2, 4);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xffaa66, 0.5);
rimLight.position.set(-4, 3, -5);
scene.add(rimLight);

const backLight = new THREE.PointLight(0xff66aa, 0.3);
backLight.position.set(0, 2, -6);
scene.add(backLight);

// ========== OBJECT MANAGEMENT ==========
let objects = [];
let selectedObject = null;
let objectIdCounter = 1;
let undoStack = [], redoStack = [];

function saveState() {
    // Simplified - in real version would serialize full scene
    console.log('State saved');
}

function undo() { /* Implement undo */ }
function redo() { /* Implement redo */ }

// ========== ASSET GENERATORS ==========
function generateHuman(type = 'male') {
    const group = new THREE.Group();
    
    // Body
    const bodyGeo = new THREE.CylinderGeometry(0.4, 0.35, 1.2, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: type === 'male' ? 0xcc9966 : 0xddaa77, roughness: 0.3, metalness: 0.1 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.6;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    
    // Head
    const headGeo = new THREE.SphereGeometry(0.35, 24, 24);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffccaa, roughness: 0.2 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.25;
    head.castShadow = true;
    group.add(head);
    
    // Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
    
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), eyeMat);
    leftEye.position.set(-0.12, 1.35, 0.35);
    group.add(leftEye);
    
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), eyeMat);
    rightEye.position.set(0.12, 1.35, 0.35);
    group.add(rightEye);
    
    // Arms
    const armGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.9, 6);
    const leftArm = new THREE.Mesh(armGeo, bodyMat);
    leftArm.position.set(-0.5, 1.0, 0);
    leftArm.rotation.z = 0.3;
    leftArm.rotation.x = 0.2;
    group.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeo, bodyMat);
    rightArm.position.set(0.5, 1.0, 0);
    rightArm.rotation.z = -0.3;
    rightArm.rotation.x = -0.2;
    group.add(rightArm);
    
    // Legs
    const legGeo = new THREE.CylinderGeometry(0.13, 0.1, 0.8, 6);
    const leftLeg = new THREE.Mesh(legGeo, bodyMat);
    leftLeg.position.set(-0.2, 0.35, 0);
    group.add(leftLeg);
    
    const rightLeg = new THREE.Mesh(legGeo, bodyMat);
    rightLeg.position.set(0.2, 0.35, 0);
    group.add(rightLeg);
    
    group.userData = { name: `Human_${type}_${objectIdCounter++}`, type: 'human' };
    return group;
}

function generateCar(type = 'sport') {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: type === 'sport' ? 0xff3333 : 0x333333, metalness: 0.7, roughness: 0.2 });
    
    // Body
    const bodyGeo = new THREE.BoxGeometry(1.2, 0.4, 2.4);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.2;
    body.castShadow = true;
    group.add(body);
    
    // Roof
    const roofGeo = new THREE.BoxGeometry(0.9, 0.3, 1.4);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.3 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 0.45, -0.2);
    group.add(roof);
    
    // Wheels
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.3 });
    const wheelGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.2, 16);
    
    const positions = [[-0.7, 0.1, -0.9], [0.7, 0.1, -0.9], [-0.7, 0.1, 0.9], [0.7, 0.1, 0.9]];
    positions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.position.set(pos[0], pos[1], pos[2]);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        group.add(wheel);
    });
    
    // Windows
    const windowMat = new THREE.MeshStandardMaterial({ color: 0x88aaff, metalness: 0.9, roughness: 0.1 });
    const windowGeo = new THREE.BoxGeometry(0.8, 0.2, 1.2);
    const windows = new THREE.Mesh(windowGeo, windowMat);
    windows.position.set(0, 0.55, -0.2);
    group.add(windows);
    
    group.userData = { name: `Car_${type}_${objectIdCounter++}`, type: 'car' };
    return group;
}

function generateTree(type = 'oak') {
    const group = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8B5A2B, roughness: 0.8 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: type === 'oak' ? 0x3c9e3c : 0x2d6a2d, roughness: 0.6 });
    
    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 1.5, 6);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    group.add(trunk);
    
    // Foliage layers
    const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.8, 8), foliageMat);
    foliage1.position.y = 1.4;
    foliage1.castShadow = true;
    group.add(foliage1);
    
    const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.7, 8), foliageMat);
    foliage2.position.y = 1.9;
    foliage2.castShadow = true;
    group.add(foliage2);
    
    const foliage3 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.6, 8), foliageMat);
    foliage3.position.y = 2.3;
    foliage3.castShadow = true;
    group.add(foliage3);
    
    group.userData = { name: `Tree_${type}_${objectIdCounter++}`, type: 'tree' };
    return group;
}

function generateHouse() {
    const group = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xc9b6a0, roughness: 0.5 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.7 });
    
    // Walls
    const walls = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 2), wallMat);
    walls.position.y = 0.75;
    walls.castShadow = true;
    group.add(walls);
    
    // Roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.8, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.55;
    roof.castShadow = true;
    group.add(roof);
    
    // Door
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x5d3a1a });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.1), doorMat);
    door.position.set(0, 0.45, 1.01);
    group.add(door);
    
    group.userData = { name: `House_${objectIdCounter++}`, type: 'house' };
    return group;
}

function generateWeapon(type = 'sword') {
    const group = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xccccdd, metalness: 0.9, roughness: 0.2 });
    
    if (type === 'sword') {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.05), metalMat);
        blade.position.y = 0.6;
        group.add(blade);
        
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.15), new THREE.MeshStandardMaterial({ color: 0x8B4513 }));
        handle.position.y = 0.15;
        group.add(handle);
        
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.2), metalMat);
        guard.position.y = 0.35;
        group.add(guard);
    } else if (type === 'gun') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.6), metalMat);
        body.position.z = 0.2;
        group.add(body);
        
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), metalMat);
        barrel.position.set(0, 0.05, 0.55);
        barrel.rotation.x = Math.PI / 2;
        group.add(barrel);
        
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 0.1), new THREE.MeshStandardMaterial({ color: 0x333333 }));
        grip.position.set(0, -0.2, 0.1);
        group.add(grip);
    }
    
    group.userData = { name: `Weapon_${type}_${objectIdCounter++}`, type: 'weapon' };
    return group;
}

// Asset mapping
const assetGenerators = {
    human_male: () => generateHuman('male'),
    human_female: () => generateHuman('female'),
    human_child: () => generateHuman('child'),
    robot: () => generateHuman('robot'),
    alien: () => generateHuman('alien'),
    car_sport: () => generateCar('sport'),
    car_suv: () => generateCar('suv'),
    truck: () => generateCar('truck'),
    motorcycle: () => generateCar('motorcycle'),
    airplane: () => generateCar('airplane'),
    helicopter: () => generateCar('helicopter'),
    boat: () => generateCar('boat'),
    tree_oak: () => generateTree('oak'),
    tree_palm: () => generateTree('palm'),
    bush: () => generateTree('bush'),
    flower: () => generateTree('flower'),
    grass: () => generateTree('grass'),
    rock: () => generateTree('rock'),
    mountain: () => generateTree('mountain'),
    house: () => generateHouse(),
    skyscraper: () => generateHouse(),
    tower: () => generateHouse(),
    castle: () => generateHouse(),
    bridge: () => generateHouse(),
    chair: () => generateHouse(),
    table: () => generateHouse(),
    lamp: () => generateHouse(),
    computer: () => generateHouse(),
    weapon_sword: () => generateWeapon('sword'),
    weapon_gun: () => generateWeapon('gun'),
    ball: () => new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 24), new THREE.MeshStandardMaterial({ color: 0xff6600 })),
    dog: () => generateHuman('dog'),
    cat: () => generateHuman('cat'),
    bird: () => generateHuman('bird'),
    horse: () => generateHuman('horse'),
    fish: () => generateHuman('fish')
};

function addAsset(assetId) {
    const generator = assetGenerators[assetId];
    if (generator) {
        const asset = generator();
        asset.position.set(Math.random() * 4 - 2, 0, Math.random() * 4 - 2);
        scene.add(asset);
        objects.push(asset);
        updateObjectList();
        selectObject(asset);
    }
}

// ========== UI EVENT HANDLERS ==========
document.querySelectorAll('.asset-item').forEach(item => {
    item.addEventListener('click', () => addAsset(item.dataset.asset));
});

document.querySelectorAll('.create-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Create primitive shape
        const shape = btn.dataset.shape;
        let geometry;
        switch(shape) {
            case 'cube': geometry = new THREE.BoxGeometry(1,1,1); break;
            case 'sphere': geometry = new THREE.SphereGeometry(0.5,32,32); break;
            case 'cylinder': geometry = new THREE.CylinderGeometry(0.5,0.5,1,32); break;
            case 'cone': geometry = new THREE.ConeGeometry(0.5,1,32); break;
            case 'torus': geometry = new THREE.TorusGeometry(0.5,0.2,32,64); break;
            case 'plane': geometry = new THREE.PlaneGeometry(1.5,1.5); break;
            case 'icosphere': geometry = new THREE.SphereGeometry(0.5,3,3); break;
            case 'torusKnot': geometry = new THREE.TorusKnotGeometry(0.5,0.15,100,16); break;
            default: geometry = new THREE.BoxGeometry(1,1,1);
        }
        const material = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.5, roughness: 0.4 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.userData = { name: `Primitive_${objectIdCounter++}`, type: shape };
        scene.add(mesh);
        objects.push(mesh);
        selectObject(mesh);
        updateObjectList();
    });
});

// Transform controls
document.getElementById('pos-x').addEventListener('input', (e) => { if(selectedObject) selectedObject.position.x = parseFloat(e.target.value); });
document.getElementById('pos-y').addEventListener('input', (e) => { if(selectedObject) selectedObject.position.y = parseFloat(e.target.value); });
document.getElementById('pos-z').addEventListener('input', (e) => { if(selectedObject) selectedObject.position.z = parseFloat(e.target.value); });
document.getElementById('rot-x').addEventListener('input', (e) => { if(selectedObject) selectedObject.rotation.x = parseFloat(e.target.value) * Math.PI/180; });
document.getElementById('rot-y').addEventListener('input', (e) => { if(selectedObject) selectedObject.rotation.y = parseFloat(e.target.value) * Math.PI/180; });
document.getElementById('rot-z').addEventListener('input', (e) => { if(selectedObject) selectedObject.rotation.z = parseFloat(e.target.value) * Math.PI/180; });
document.getElementById('scale-x').addEventListener('input', (e) => { if(selectedObject) selectedObject.scale.x = parseFloat(e.target.value); });
document.getElementById('scale-y').addEventListener('input', (e) => { if(selectedObject) selectedObject.scale.y = parseFloat(e.target.value); });
document.getElementById('scale-z').addEventListener('input', (e) => { if(selectedObject) selectedObject.scale.z = parseFloat(e.target.value); });

// Material controls
document.getElementById('mat-color').addEventListener('input', (e) => { if(selectedObject && selectedObject.material) selectedObject.material.color.set(e.target.value); });
document.getElementById('mat-metal').addEventListener('input', (e) => { if(selectedObject && selectedObject.material) selectedObject.material.metalness = parseFloat(e.target.value); });
document.getElementById('mat-rough').addEventListener('input', (e) => { if(selectedObject && selectedObject.material) selectedObject.material.roughness = parseFloat(e.target.value); });
document.getElementById('mat-emit').addEventListener('input', (e) => { if(selectedObject && selectedObject.material) selectedObject.material.emissiveIntensity = parseFloat(e.target.value); });
document.getElementById('mat-opacity').addEventListener('input', (e) => { 
    if(selectedObject && selectedObject.material) {
        selectedObject.material.transparent = true;
        selectedObject.material.opacity = parseFloat(e.target.value);
    }
});

// Render controls
document.getElementById('render-exposure').addEventListener('input', (e) => { renderer.toneMappingExposure = parseFloat(e.target.value); });
document.getElementById('render-bloom').addEventListener('input', (e) => { 
    const val = parseFloat(e.target.value);
    if(bloomPass) bloomPass.strength = val;
});

document.getElementById('bg-color').addEventListener('input', (e) => { scene.background = new THREE.Color(e.target.value); });

// View modes
document.querySelectorAll('.view-mode').forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.view;
        switch(mode) {
            case 'front': camera.position.set(0, 0, 12); controls.target.set(0,0,0); break;
            case 'top': camera.position.set(0, 12, 0); controls.target.set(0,0,0); break;
            case 'side': camera.position.set(12, 0, 0); controls.target.set(0,0,0); break;
            case 'wireframe': scene.traverse(obj => { if(obj.isMesh) obj.material.wireframe = !obj.material.wireframe; }); break;
        }
        controls.update();
    });
});

// Particle system preset
document.getElementById('add-particle-system').addEventListener('click', () => {
    const preset = document.getElementById('part-preset').value;
    let color, size, count, velocity;
    switch(preset) {
        case 'fire': color = 0xff6600; size = 0.08; count = 500; velocity = new THREE.Vector3(0, 1, 0); break;
        case 'smoke': color = 0x888888; size = 0.15; count = 300; velocity = new THREE.Vector3(0, 0.5, 0); break;
        case 'rain': color = 0x88aaff; size = 0.03; count = 2000; velocity = new THREE.Vector3(0, -2, 0); break;
        case 'snow': color = 0xffffff; size = 0.05; count = 1500; velocity = new THREE.Vector3(0, -0.5, 0.2); break;
        case 'sparks': color = 0xffaa44; size = 0.04; count = 800; velocity = new THREE.Vector3(0, 1.5, 0); break;
        default: color = 0x88ff88; size = 0.06; count = 400;
    }
    
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for(let i = 0; i < count; i++) {
        positions[i*3] = (Math.random() - 0.5) * 2;
        positions[i*3+1] = Math.random() * 2;
        positions[i*3+2] = (Math.random() - 0.5) * 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const particleMat = new THREE.PointsMaterial({ color: color, size: size, transparent: true, blending: THREE.AdditiveBlending });
    const particles = new THREE.Points(particleGeo, particleMat);
    particles.userData = { velocity: velocity, type: 'particle' };
    if(selectedObject) {
        selectedObject.add(particles);
    } else {
        scene.add(particles);
        objects.push(particles);
    }
});

// Export/Import
document.getElementById('export-project').addEventListener('click', () => {
    const exporter = new GLTFExporter();
    const tempScene = new THREE.Scene();
    objects.forEach(obj => tempScene.add(obj.clone()));
    exporter.parse(tempScene, (result) => {
        const blob = new Blob([JSON.stringify(result)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `nebolus_project_${Date.now()}.gltf`;
        link.click();
    }, { binary: false });
});

document.getElementById('render-image').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = renderer.domElement.toDataURL();
    link.download = `render_${Date.now()}.png`;
    link.click();
});

// Timeline animation
let isPlaying = false;
let currentTime = 0;
let keyframes = [];

document.getElementById('timeline-play').addEventListener('click', () => { isPlaying = true; animateTimeline(); });
document.getElementById('timeline-stop').addEventListener('click', () => { isPlaying = false; });

function animateTimeline() {
    if(!isPlaying) return;
    currentTime += 1/30;
    if(currentTime > 5) currentTime = 0;
    document.getElementById('timeline-time').textContent = `${Math.floor(currentTime/60)}:${Math.floor(currentTime%60)}`;
    document.getElementById('timeline-slider').value = (currentTime/5) * 120;
    requestAnimationFrame(animateTimeline);
}

// Update object list
function updateObjectList() {
    const container = document.getElementById('outliner-tree');
    container.innerHTML = '';
    objects.forEach(obj => {
        const div = document.createElement('div');
        div.className = 'outliner-item' + (selectedObject === obj ? ' selected' : '');
        div.innerHTML = `<span class="icon">${obj.userData.type === 'human' ? '👤' : obj.userData.type === 'car' ? '🚗' : obj.userData.type === 'tree' ? '🌳' : '📦'}</span>
                        <span class="name">${obj.userData.name || 'Object'}</span>`;
        div.onclick = () => selectObject(obj);
        container.appendChild(div);
    });
    document.getElementById('object-count').textContent = `Objects: ${objects.length}`;
}

function selectObject(obj) {
    if(selectedObject) {
        if(selectedObject.material) selectedObject.material.emissiveIntensity = 0;
    }
    selectedObject = obj;
    if(selectedObject && selectedObject.material) {
        selectedObject.material.emissiveIntensity = 0.15;
    }
    updateObjectList();
}

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const parent = btn.closest('.sidebar');
        const tabId = btn.dataset.tab;
        parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        parent.querySelector(`#${tabId}-tab`).classList.add('active');
    });
});

// Tool switching
document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn[data-tool]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Change transform gizmo behavior
        const tool = btn.dataset.tool;
        controls.enableRotate = tool === 'select' || tool === 'rotate';
        // In real version, implement transform controls
    });
});

// ========== RENDER LOOP ==========
let lastTime = 0, frameCount = 0;

function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    renderer.setSize(width, height);
    if(composer) composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    
    // Simple particle animation
    objects.forEach(obj => {
        if(obj.userData.type === 'particle' && obj.userData.velocity) {
            obj.position.x += obj.userData.velocity.x * 0.02;
            obj.position.y += obj.userData.velocity.y * 0.02;
            obj.position.z += obj.userData.velocity.z * 0.02;
            if(obj.position.y < -2) obj.position.y = 2;
        }
    });
    
    if(composer) {
        composer.render();
    } else {
        renderer.render(scene, camera);
    }
    
    frameCount++;
    const now = performance.now();
    if(now - lastTime >= 1000) {
        document.getElementById('fps-counter').textContent = `${frameCount} FPS`;
        frameCount = 0;
        lastTime = now;
    }
}

// Start
animate();

console.log('NebolusStudio Pro Loaded - Reseller Edition');