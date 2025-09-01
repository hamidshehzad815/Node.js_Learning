/**
 * THREE.JS 3D CHAT VISUALIZATION
 *
 * This module creates an immersive 3D chat experience with:
 * - Floating 3D message bubbles
 * - User avatars as geometric shapes
 * - Particle effects for typing indicators
 * - Room environment visualization
 * - Interactive camera controls
 */

class ThreeChatScene {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.messageObjects = [];
    this.userAvatars = new Map();
    this.particles = [];
    this.isActive = false;
    this.animationId = null;

    // Scene settings
    this.messageCount = 0;
    this.maxMessages = 20; // Limit for performance

    this.init();
  }

  /**
   * Initialize the Three.js scene
   */
  init() {
    const canvas = document.getElementById("threejs-canvas");

    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0a0a);

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 10);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    this.setupLighting();

    // Environment
    this.createEnvironment();

    // Controls
    this.setupControls();

    // Event listeners
    window.addEventListener("resize", () => this.onWindowResize());

    // Start animation loop
    this.animate();

    console.log("🌌 3D Chat Scene initialized");
  }

  /**
   * Setup scene lighting
   */
  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);

    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    // Point lights for atmosphere
    const colors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4];
    colors.forEach((color, index) => {
      const light = new THREE.PointLight(color, 0.5, 50);
      const angle = (index / colors.length) * Math.PI * 2;
      light.position.set(
        Math.cos(angle) * 20,
        Math.sin(angle) * 10,
        Math.random() * 10 - 5
      );
      this.scene.add(light);
    });
  }

  /**
   * Create environment elements
   */
  createEnvironment() {
    // Floating particles background
    this.createStarField();

    // Room boundary
    this.createRoomBoundary();
  }

  /**
   * Create star field background
   */
  createStarField() {
    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1,
      transparent: true,
      opacity: 0.8,
    });

    const starVertices = [];
    for (let i = 0; i < 1000; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starVertices.push(x, y, z);
    }

    starGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(starVertices, 3)
    );
    const stars = new THREE.Points(starGeometry, starMaterial);
    this.scene.add(stars);
  }

  /**
   * Create room boundary visualization
   */
  createRoomBoundary() {
    const geometry = new THREE.BoxGeometry(30, 20, 30);
    const material = new THREE.MeshBasicMaterial({
      color: 0x333333,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const roomBoundary = new THREE.Mesh(geometry, material);
    this.scene.add(roomBoundary);
  }

  /**
   * Setup camera controls
   */
  setupControls() {
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    document.addEventListener("mousemove", (event) => {
      mouseX = (event.clientX - window.innerWidth / 2) / 100;
      mouseY = (event.clientY - window.innerHeight / 2) / 100;
    });

    // Smooth camera movement
    const updateCamera = () => {
      targetX += (mouseX - targetX) * 0.05;
      targetY += (-mouseY - targetY) * 0.05;

      this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
      this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
      this.camera.lookAt(0, 0, 0);
    };

    this.updateCamera = updateCamera;
  }

  /**
   * Add a 3D message to the scene
   */
  addMessage(messageData) {
    if (this.messageObjects.length >= this.maxMessages) {
      // Remove oldest message
      const oldMessage = this.messageObjects.shift();
      this.scene.remove(oldMessage.mesh);
    }

    const messageObj = this.createMessageBubble(messageData);
    this.messageObjects.push(messageObj);
    this.scene.add(messageObj.mesh);

    // Animate message entrance
    this.animateMessageEntrance(messageObj);
  }

  /**
   * Create a 3D message bubble
   */
  createMessageBubble(messageData) {
    const { name, text, time } = messageData;

    // Determine color based on sender
    const isAdmin = name === "Admin";
    const color = isAdmin ? 0xff6b6b : this.getUserColor(name);

    // Create bubble geometry
    const geometry = new THREE.SphereGeometry(1, 16, 16);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      transparent: true,
      opacity: 0.8,
      emissive: color,
      emissiveIntensity: 0.2,
    });

    const mesh = new THREE.Mesh(geometry, material);

    // Position message randomly in space
    mesh.position.set(
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 20
    );

    // Add text sprite
    const textSprite = this.createTextSprite(text, name);
    mesh.add(textSprite);

    return {
      mesh: mesh,
      data: messageData,
      createdAt: Date.now(),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02
      ),
    };
  }

  /**
   * Create text sprite for message
   */
  createTextSprite(text, sender) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    // Canvas settings
    canvas.width = 512;
    canvas.height = 256;

    // Text settings
    context.fillStyle = "rgba(0, 0, 0, 0.8)";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "white";
    context.font = "Bold 32px Arial";
    context.textAlign = "center";

    // Draw sender name
    context.fillText(sender, canvas.width / 2, 60);

    // Draw message (word wrap)
    context.font = "24px Arial";
    const words = text.split(" ");
    let line = "";
    let y = 120;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + " ";
      const metrics = context.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > canvas.width - 40 && i > 0) {
        context.fillText(line, canvas.width / 2, y);
        line = words[i] + " ";
        y += 35;
      } else {
        line = testLine;
      }
    }
    context.fillText(line, canvas.width / 2, y);

    // Create sprite
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(4, 2, 1);
    sprite.position.set(0, 2, 0);

    return sprite;
  }

  /**
   * Get consistent color for user
   */
  getUserColor(username) {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }

    const colors = [0x4ecdc4, 0x45b7d1, 0x96ceb4, 0xffeaa7, 0xdda0dd, 0x98d8c8];
    return colors[Math.abs(hash) % colors.length];
  }

  /**
   * Animate message entrance
   */
  animateMessageEntrance(messageObj) {
    messageObj.mesh.scale.set(0.1, 0.1, 0.1);
    messageObj.mesh.material.opacity = 0;

    const startTime = Date.now();
    const duration = 1000; // 1 second

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);

      messageObj.mesh.scale.setScalar(easeOut);
      messageObj.mesh.material.opacity = easeOut * 0.8;

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }

  /**
   * Add typing indicator particles
   */
  addTypingIndicator(username) {
    const userColor = this.getUserColor(username);

    // Create particle system
    const particleCount = 50;
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];

    for (let i = 0; i < particleCount; i++) {
      positions.push(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5
      );

      const color = new THREE.Color(userColor);
      colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
    });

    const particles = new THREE.Points(geometry, material);
    particles.userData = { username, createdAt: Date.now() };

    this.scene.add(particles);
    this.particles.push(particles);

    // Remove after 3 seconds
    setTimeout(() => {
      this.removeTypingIndicator(username);
    }, 3000);
  }

  /**
   * Remove typing indicator
   */
  removeTypingIndicator(username) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (this.particles[i].userData.username === username) {
        this.scene.remove(this.particles[i]);
        this.particles.splice(i, 1);
      }
    }
  }

  /**
   * Toggle 3D scene visibility
   */
  toggle3DView() {
    this.isActive = !this.isActive;
    const sceneContainer = document.getElementById("scene-container");

    if (this.isActive) {
      sceneContainer.style.display = "block";
      document.body.classList.add("scene-active");
    } else {
      sceneContainer.style.display = "none";
      document.body.classList.remove("scene-active");
    }
  }

  /**
   * Reset camera position
   */
  resetCamera() {
    this.camera.position.set(0, 0, 10);
    this.camera.lookAt(0, 0, 0);
  }

  /**
   * Run demo with sample messages
   */
  runDemo() {
    const demoMessages = [
      { name: "Alice", text: "Hello everyone! 👋", time: "12:00:01" },
      { name: "Bob", text: "This 3D chat is amazing!", time: "12:00:05" },
      {
        name: "Admin",
        text: "Welcome to the 3D chat experience",
        time: "12:00:10",
      },
      {
        name: "Charlie",
        text: "I love how messages float in space! ⭐",
        time: "12:00:15",
      },
      {
        name: "Diana",
        text: "The particle effects are so cool!",
        time: "12:00:20",
      },
    ];

    if (!this.isActive) {
      this.toggle3DView();
    }

    demoMessages.forEach((msg, index) => {
      setTimeout(() => {
        this.addMessage(msg);
        if (index < demoMessages.length - 1) {
          this.addTypingIndicator(demoMessages[index + 1].name);
        }
      }, index * 2000);
    });
  }

  /**
   * Handle window resize
   */
  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /**
   * Animation loop
   */
  animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    // Update camera
    if (this.updateCamera) {
      this.updateCamera();
    }

    // Animate message bubbles
    this.messageObjects.forEach((msgObj, index) => {
      if (msgObj.mesh) {
        // Floating animation
        msgObj.mesh.position.add(msgObj.velocity);
        msgObj.mesh.rotation.x += 0.01;
        msgObj.mesh.rotation.y += 0.01;

        // Boundary check
        if (Math.abs(msgObj.mesh.position.x) > 15) msgObj.velocity.x *= -1;
        if (Math.abs(msgObj.mesh.position.y) > 10) msgObj.velocity.y *= -1;
        if (Math.abs(msgObj.mesh.position.z) > 15) msgObj.velocity.z *= -1;

        // Fade out old messages
        const age = Date.now() - msgObj.createdAt;
        if (age > 30000) {
          // 30 seconds
          msgObj.mesh.material.opacity *= 0.98;
          if (msgObj.mesh.material.opacity < 0.1) {
            this.scene.remove(msgObj.mesh);
            this.messageObjects.splice(index, 1);
          }
        }
      }
    });

    // Animate particles
    this.particles.forEach((particle) => {
      particle.rotation.x += 0.02;
      particle.rotation.y += 0.02;

      // Pulse effect
      const time = Date.now() * 0.001;
      particle.material.opacity = 0.3 + Math.sin(time * 3) * 0.3;
    });

    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Cleanup
   */
  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    // Clear scene
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0]);
    }

    this.renderer.dispose();
  }
}

// Initialize the 3D scene when DOM is loaded
let threeChatScene;

document.addEventListener("DOMContentLoaded", () => {
  threeChatScene = new ThreeChatScene();

  // Setup controls
  const toggle3DBtn = document.getElementById("toggle-3d");
  const resetCameraBtn = document.getElementById("reset-camera");
  const demoBtn = document.getElementById("demo-messages");
  const view3DBtn = document.getElementById("view-3d");
  const view2DBtn = document.getElementById("view-2d");

  if (toggle3DBtn) {
    toggle3DBtn.addEventListener("click", () => {
      threeChatScene.toggle3DView();
      toggle3DBtn.textContent = threeChatScene.isActive
        ? "💬 Back to 2D"
        : "🎮 Toggle 3D View";
    });
  }

  if (resetCameraBtn) {
    resetCameraBtn.addEventListener("click", () => {
      threeChatScene.resetCamera();
    });
  }

  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      threeChatScene.runDemo();
    });
  }

  if (view3DBtn && view2DBtn) {
    view3DBtn.addEventListener("click", () => {
      threeChatScene.toggle3DView();
      view3DBtn.classList.add("active");
      view2DBtn.classList.remove("active");
    });

    view2DBtn.addEventListener("click", () => {
      if (threeChatScene.isActive) {
        threeChatScene.toggle3DView();
      }
      view2DBtn.classList.add("active");
      view3DBtn.classList.remove("active");
    });
  }
});

// Export for use in app.js
window.threeChatScene = threeChatScene;
