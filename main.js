/*
 * 3D Car Showcase - Main Application
 * 
 * Run locally using a simple server:
 * python -m http.server 8000
 * or
 * npx http-server .
 * 
 * Then open http://localhost:8000/
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// ============================================================================
// CONFIGURATION & DATA
// ============================================================================

const slides = [
    {
        id: 'sedan',
        title: 'Sedan LX',
        description: 'A comfort-first daily driver with efficient powertrain and premium interior.',
        modelUrl: 'assets/models/sedan.glb',
        camera: { position: [3, 1.5, 5], target: [0, 0.7, 0] },
        hotspots: [
            { name: 'Headlights', position: [0.9, 0.6, 1.5], text: 'Adaptive LED headlights with auto high-beam' },
            { name: 'Wheels', position: [1.2, 0.35, 0.2], text: '19" alloy wheels with performance tires' },
            { name: 'Door', position: [1.3, 0.8, -0.5], text: 'Soft-close doors with keyless entry' }
        ]
    },
    {
        id: 'suv',
        title: 'SUV Explorer',
        description: 'Rugged capability meets refined luxury in this versatile all-terrain vehicle.',
        modelUrl: 'assets/models/suv.glb',
        camera: { position: [4, 2, 6], target: [0, 1, 0] },
        hotspots: [
            { name: 'Roof Rack', position: [0, 2.2, 0], text: 'Integrated roof rails for adventure gear' },
            { name: 'Grille', position: [0, 1.2, 2], text: 'Bold chrome grille with active shutters' },
            { name: 'Wheels', position: [1.4, 0.5, 0], text: '21" off-road capable alloy wheels' }
        ]
    },
    {
        id: 'sports',
        title: 'Sports GT',
        description: 'Pure performance engineering with aerodynamic design and twin-turbo power.',
        modelUrl: 'assets/models/sports.glb',
        camera: { position: [3.5, 1, 4.5], target: [0, 0.5, 0] },
        hotspots: [
            { name: 'Spoiler', position: [0, 1.1, -2], text: 'Active rear spoiler for downforce' },
            { name: 'Exhaust', position: [0.6, 0.3, -2.2], text: 'Quad titanium exhaust system' },
            { name: 'Air Intake', position: [0.8, 0.5, 1.8], text: 'Performance air intake system' }
        ]
    }
];

// ============================================================================
// GLOBAL STATE
// ============================================================================

let scene, camera, renderer, controls;
let currentSlideIndex = 0;
let currentModel = null;
let modelCache = {};
let hotspotMeshes = [];
let isExploreMode = false;
let isAutoPlay = false;
let autoPlayInterval = null;
let isTransitioning = false;
let raycaster, mouse;

const loadingManager = new THREE.LoadingManager();
const gltfLoader = new GLTFLoader(loadingManager);

// ============================================================================
// INITIALIZATION
// ============================================================================

function init() {
    // Check WebGL support
    if (!checkWebGLSupport()) {
        document.getElementById('webgl-error').classList.remove('hidden');
        return;
    }

    // Setup loading manager
    setupLoadingManager();

    // Initialize Three.js scene
    initScene();
    initCamera();
    initRenderer();
    initLights();
    initGround();
    initControls();

    // Setup raycaster for hotspot interaction
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Setup UI
    initUI();
    generateProgressDots();

    // Load first slide
    loadSlide(currentSlideIndex);

    // Start animation loop
    animate();

    // Event listeners
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onMouseClick);
}

function checkWebGLSupport() {
    try {
        const canvas = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && 
            (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) {
        return false;
    }
}

function setupLoadingManager() {
    const loadingOverlay = document.getElementById('loading-overlay');
    const percentageEl = document.querySelector('.loader-percentage');

    loadingManager.onProgress = (url, loaded, total) => {
        const progress = Math.round((loaded / total) * 100);
        percentageEl.textContent = `${progress}%`;
    };

    loadingManager.onLoad = () => {
        setTimeout(() => {
            loadingOverlay.classList.add('hidden');
        }, 500);
    };
}

// ============================================================================
// SCENE SETUP
// ============================================================================

function initScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0f);
    scene.fog = new THREE.Fog(0x0a0a0f, 10, 50);
}

function initCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
    const initialCam = slides[0].camera;
    camera.position.set(...initialCam.position);
    camera.lookAt(...initialCam.target);
}

function initRenderer() {
    const canvas = document.getElementById('three-canvas');
    renderer = new THREE.WebGLRenderer({ 
        canvas, 
        antialias: true,
        alpha: false 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
}

function initLights() {
    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Main directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0x4488ff, 0.5);
    fillLight.position.set(-5, 5, -5);
    scene.add(fillLight);

    // Rim light for edge definition
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
    rimLight.position.set(0, 3, -8);
    scene.add(rimLight);

    // Hemisphere light for natural sky/ground lighting
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x0a0a0f, 0.4);
    scene.add(hemiLight);
}

function initGround() {
    // Ground plane with shadow receiving
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.ShadowMaterial({ 
        opacity: 0.3,
        color: 0x000000
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Add subtle grid for depth perception
    const gridHelper = new THREE.GridHelper(50, 50, 0x444444, 0x222222);
    gridHelper.material.opacity = 0.1;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);
}

function initControls() {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI / 2;
    controls.enabled = false; // Disabled by default, enabled in explore mode
}

// ============================================================================
// MODEL LOADING
// ============================================================================

function loadSlide(index) {
    if (isTransitioning) return;
    
    isTransitioning = true;
    currentSlideIndex = index;
    const slide = slides[index];

    // Update UI
    updateSlideInfo(slide);
    updateProgressDots();

    // Clear existing hotspots
    clearHotspots();

    // Load or retrieve cached model
    if (modelCache[slide.id]) {
        displayModel(modelCache[slide.id], slide);
    } else {
        loadModel(slide);
    }
}

function loadModel(slide) {
    gltfLoader.load(
        slide.modelUrl,
        (gltf) => {
            modelCache[slide.id] = gltf.scene;
            displayModel(gltf.scene, slide);
        },
        (progress) => {
            // Optional: show loading progress per model
        },
        (error) => {
            console.warn(`Failed to load model: ${slide.modelUrl}`, error);
            createPlaceholderModel(slide);
        }
    );
}

function createPlaceholderModel(slide) {
    // Create a simple placeholder box when model fails to load
    const geometry = new THREE.BoxGeometry(2, 1, 4);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x00d4ff,
        metalness: 0.7,
        roughness: 0.3
    });
    const placeholder = new THREE.Mesh(geometry, material);
    placeholder.castShadow = true;
    placeholder.receiveShadow = true;
    placeholder.position.y = 0.5;

    // Add text sprite indicating model unavailable
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 128;
    context.fillStyle = '#ffffff';
    context.font = 'bold 48px Arial';
    context.textAlign = 'center';
    context.fillText('Model Unavailable', 256, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.position.y = 2;
    sprite.scale.set(4, 1, 1);
    placeholder.add(sprite);

    const group = new THREE.Group();
    group.add(placeholder);
    
    modelCache[slide.id] = group;
    displayModel(group, slide);
}

function displayModel(model, slide) {
    // Remove current model
    if (currentModel) {
        scene.remove(currentModel);
    }

    // Clone the model to avoid issues with reuse
    currentModel = model.clone();
    
    // Enable shadows on all meshes
    currentModel.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    // Center and scale model
    const box = new THREE.Box3().setFromObject(currentModel);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    
    // Position model on ground
    currentModel.position.y = -box.min.y;
    
    scene.add(currentModel);

    // Animate model entrance
    currentModel.scale.set(0.8, 0.8, 0.8);
    animateModelEntrance();

    // Transition camera
    transitionCamera(slide.camera);

    // Create hotspots
    createHotspots(slide.hotspots);

    setTimeout(() => {
        isTransitioning = false;
    }, 1000);
}

function animateModelEntrance() {
    if (!currentModel) return;
    
    const startScale = 0.8;
    const endScale = 1.0;
    const duration = 800;
    const startTime = Date.now();

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutCubic(progress);
        
        const scale = startScale + (endScale - startScale) * eased;
        currentModel.scale.set(scale, scale, scale);

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

function transitionCamera(targetCam) {
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(...targetCam.position);
    const startTarget = controls.target.clone();
    const endTarget = new THREE.Vector3(...targetCam.target);
    
    const duration = 1500;
    const startTime = Date.now();

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutCubic(progress);

        camera.position.lerpVectors(startPos, endPos, eased);
        controls.target.lerpVectors(startTarget, endTarget, eased);
        controls.update();

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }

    animate();
}

// ============================================================================
// HOTSPOTS
// ============================================================================

function createHotspots(hotspots) {
    clearHotspots();

    hotspots.forEach((hotspot) => {
        const geometry = new THREE.SphereGeometry(0.08, 16, 16);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0x00d4ff,
            transparent: true,
            opacity: 0.8
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...hotspot.position);
        mesh.userData = { 
            isHotspot: true, 
            name: hotspot.name, 
            text: hotspot.text 
        };

        // Add pulsing animation
        mesh.userData.pulsePhase = Math.random() * Math.PI * 2;

        scene.add(mesh);
        hotspotMeshes.push(mesh);

        // Add ring around hotspot
        const ringGeometry = new THREE.RingGeometry(0.1, 0.12, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x00d4ff,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        mesh.add(ring);
    });
}

function clearHotspots() {
    hotspotMeshes.forEach(mesh => scene.remove(mesh));
    hotspotMeshes = [];
    hideHotspotCard();
}

function updateHotspots() {
    hotspotMeshes.forEach((mesh) => {
        // Pulsing animation
        mesh.userData.pulsePhase += 0.05;
        const scale = 1 + Math.sin(mesh.userData.pulsePhase) * 0.2;
        mesh.scale.set(scale, scale, scale);

        // Billboard effect - face camera
        mesh.lookAt(camera.position);
    });
}

function showHotspotCard(hotspot, screenPos) {
    const card = document.getElementById('hotspot-card');
    const title = card.querySelector('.hotspot-title');
    const text = card.querySelector('.hotspot-text');

    title.textContent = hotspot.name;
    text.textContent = hotspot.text;

    card.style.left = `${screenPos.x}px`;
    card.style.top = `${screenPos.y}px`;
    card.classList.remove('hidden');
}

function hideHotspotCard() {
    document.getElementById('hotspot-card').classList.add('hidden');
}

// ============================================================================
// UI CONTROLS
// ============================================================================

function initUI() {
    // Navigation buttons
    document.getElementById('prev-btn').addEventListener('click', () => {
        if (!isTransitioning) {
            const newIndex = (currentSlideIndex - 1 + slides.length) % slides.length;
            loadSlide(newIndex);
            resetAutoPlay();
        }
    });

    document.getElementById('next-btn').addEventListener('click', () => {
        if (!isTransitioning) {
            const newIndex = (currentSlideIndex + 1) % slides.length;
            loadSlide(newIndex);
            resetAutoPlay();
        }
    });

    // Explore button
    document.getElementById('explore-btn').addEventListener('click', toggleExploreMode);

    // Auto-play toggle
    document.getElementById('autoplay-toggle').addEventListener('click', toggleAutoPlay);
}

function generateProgressDots() {
    const container = document.getElementById('progress-dots');
    container.innerHTML = '';

    slides.forEach((slide, index) => {
        const dot = document.createElement('div');
        dot.className = 'dot';
        if (index === currentSlideIndex) {
            dot.classList.add('active');
        }
        dot.addEventListener('click', () => {
            if (!isTransitioning) {
                loadSlide(index);
                resetAutoPlay();
            }
        });
        container.appendChild(dot);
    });
}

function updateProgressDots() {
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlideIndex);
    });
}

function updateSlideInfo(slide) {
    const title = document.getElementById('car-title');
    const description = document.getElementById('car-description');

    // Fade out
    title.style.opacity = '0';
    description.style.opacity = '0';

    setTimeout(() => {
        title.textContent = slide.title;
        description.textContent = slide.description;
        
        // Fade in
        title.style.opacity = '1';
        description.style.opacity = '1';
    }, 300);
}

function toggleExploreMode() {
    isExploreMode = !isExploreMode;
    controls.enabled = isExploreMode;
    
    const btn = document.getElementById('explore-btn');
    btn.classList.toggle('active', isExploreMode);
    
    if (isExploreMode) {
        btn.innerHTML = '<span>✕</span><span>Exit Explore</span>';
        pauseAutoPlay();
    } else {
        btn.innerHTML = '<span>🔄</span><span>Explore 360°</span>';
        // Reset camera to slide default
        const slide = slides[currentSlideIndex];
        transitionCamera(slide.camera);
    }
}

function toggleAutoPlay() {
    isAutoPlay = !isAutoPlay;
    const btn = document.getElementById('autoplay-toggle');
    btn.classList.toggle('active', isAutoPlay);

    if (isAutoPlay) {
        startAutoPlay();
    } else {
        stopAutoPlay();
    }
}

function startAutoPlay() {
    stopAutoPlay();
    autoPlayInterval = setInterval(() => {
        if (!isExploreMode && !isTransitioning) {
            const newIndex = (currentSlideIndex + 1) % slides.length;
            loadSlide(newIndex);
        }
    }, 7000); // 7 seconds per slide
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

function pauseAutoPlay() {
    if (isAutoPlay) {
        stopAutoPlay();
    }
}

function resetAutoPlay() {
    if (isAutoPlay) {
        startAutoPlay();
    }
}

// ============================================================================
// INTERACTION
// ============================================================================

function onMouseMove(event) {
    // Update mouse position for raycasting
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Check for hotspot hover
    if (!isExploreMode) {
        checkHotspotHover();
    }
}

function onMouseClick(event) {
    if (isExploreMode) return;

    // Check for hotspot click
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(hotspotMeshes);

    if (intersects.length > 0) {
        const hotspot = intersects[0].object.userData;
        const screenPos = toScreenPosition(intersects[0].object, camera);
        showHotspotCard(hotspot, screenPos);
    }
}

function checkHotspotHover() {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(hotspotMeshes);

    if (intersects.length > 0) {
        document.body.style.cursor = 'pointer';
        const hotspot = intersects[0].object.userData;
        const screenPos = toScreenPosition(intersects[0].object, camera);
        showHotspotCard(hotspot, screenPos);
    } else {
        document.body.style.cursor = 'default';
        hideHotspotCard();
    }
}

function toScreenPosition(obj, camera) {
    const vector = new THREE.Vector3();
    obj.getWorldPosition(vector);
    vector.project(camera);

    const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
    const y = (vector.y * -0.5 + 0.5) * window.innerHeight;

    return { x: x + 20, y: y - 80 }; // Offset for better positioning
}

// ============================================================================
// ANIMATION LOOP
// ============================================================================

function animate() {
    requestAnimationFrame(animate);

    // Update controls
    if (controls.enabled) {
        controls.update();
    }

    // Update hotspots
    updateHotspots();

    // Subtle model rotation when not in explore mode
    if (currentModel && !isExploreMode) {
        currentModel.rotation.y += 0.002;
    }

    // Render scene
    renderer.render(scene, camera);
}

// ============================================================================
// WINDOW RESIZE
// ============================================================================

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ============================================================================
// START APPLICATION
// ============================================================================

init();
