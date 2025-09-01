/**
 * Simple 3D Chat Visualization
 * Clean and lightweight Three.js implementation
 */

class ThreeChatScene {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.messageObjects = [];
    this.isActive = false;
    this.animationId = null;

    this.init();
  }

  /**
   * Initialize the Three.js scene
   */
  init() {
    const canvas = document.getElementById("threejs-canvas");

    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 15);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x1a1a2e, 1);

    // Add some basic lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(0, 0, 10);
    this.scene.add(directionalLight);

    // Handle window resize
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Hide 3D scene initially
    canvas.style.display = "none";
  }

  /**
   * Toggle between 2D and 3D view
   */
  toggle3DView() {
    const canvas = document.getElementById("threejs-canvas");
    const chatContainer = document.querySelector(".chat-container");
    const modeIndicator = document.querySelector(".mode-indicator");

    if (!this.isActive) {
      // Switch to 3D
      canvas.style.display = "block";
      chatContainer.style.display = "none";
      modeIndicator.style.display = "block";
      this.isActive = true;
      this.startAnimation();
    } else {
      // Switch to 2D
      canvas.style.display = "none";
      chatContainer.style.display = "flex";
      modeIndicator.style.display = "none";
      this.isActive = false;
      this.stopAnimation();
    }
  }

  /**
   * Add a message to the 3D scene
   */
  addMessage(messageData) {
    if (!this.isActive) return;

    // Create message bubble
    const geometry = new THREE.SphereGeometry(1, 16, 16);
    const material = new THREE.MeshBasicMaterial({
      color: this.getMessageColor(messageData.name),
      transparent: true,
      opacity: 0.8,
    });

    const messageSphere = new THREE.Mesh(geometry, material);

    // Position randomly in space
    messageSphere.position.set(
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 10
    );

    // Add text label
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = 512;
    canvas.height = 256;

    context.fillStyle = "#ffffff";
    context.font = "bold 32px Arial";
    context.textAlign = "center";
    context.fillText(messageData.name, 256, 80);
    context.font = "24px Arial";
    context.fillText(messageData.text.substring(0, 30), 256, 140);

    const texture = new THREE.CanvasTexture(canvas);
    const labelMaterial = new THREE.SpriteMaterial({ map: texture });
    const label = new THREE.Sprite(labelMaterial);
    label.scale.set(4, 2, 1);
    label.position.copy(messageSphere.position);
    label.position.y += 2;

    this.scene.add(messageSphere);
    this.scene.add(label);

    // Store for cleanup
    const messageObj = { mesh: messageSphere, label: label };
    this.messageObjects.push(messageObj);

    // Limit messages for performance
    if (this.messageObjects.length > 15) {
      const oldest = this.messageObjects.shift();
      this.scene.remove(oldest.mesh);
      this.scene.remove(oldest.label);
    }

    // Animate entrance
    messageSphere.scale.set(0, 0, 0);
    const animate = () => {
      if (messageSphere.scale.x < 1) {
        messageSphere.scale.multiplyScalar(1.05);
        requestAnimationFrame(animate);
      }
    };
    animate();
  }

  /**
   * Get color for message based on user name
   */
  getMessageColor(name) {
    const colors = [
      0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4, 0xfeca57, 0xff9ff3, 0x54a0ff,
    ];
    const hash = name.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  /**
   * Start animation loop
   */
  startAnimation() {
    const animate = () => {
      if (!this.isActive) return;

      this.animationId = requestAnimationFrame(animate);

      // Gentle rotation for message bubbles
      this.messageObjects.forEach((obj) => {
        obj.mesh.rotation.y += 0.01;
        obj.mesh.rotation.x += 0.005;
      });

      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  /**
   * Stop animation loop
   */
  stopAnimation() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * Reset camera position
   */
  resetCamera() {
    this.camera.position.set(0, 0, 15);
    this.camera.lookAt(0, 0, 0);
  }

  /**
   * Run demo messages
   */
  runDemo() {
    if (!this.isActive) {
      this.toggle3DView();
    }

    const demoMessages = [
      { name: "Alice", text: "Hello everyone! 👋" },
      { name: "Bob", text: "How's the 3D view?" },
      { name: "Charlie", text: "This is amazing!" },
      { name: "Diana", text: "Love the floating bubbles" },
      { name: "Eve", text: "So cool! 🚀" },
    ];

    demoMessages.forEach((msg, index) => {
      setTimeout(() => {
        this.addMessage(msg);
      }, index * 1500);
    });
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  // Create the 3D scene
  const threeChatScene = new ThreeChatScene();

  // Button event listeners
  const toggle3DBtn = document.getElementById("toggle-3d");
  const resetCameraBtn = document.getElementById("reset-camera");
  const demoBtn = document.getElementById("demo-messages");
  const view3DBtn = document.getElementById("view-3d");
  const view2DBtn = document.getElementById("view-2d");

  if (toggle3DBtn) {
    toggle3DBtn.addEventListener("click", () => {
      threeChatScene.toggle3DView();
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
      if (!threeChatScene.isActive) {
        threeChatScene.toggle3DView();
      }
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

  // Export for use in app.js
  window.threeChatScene = threeChatScene;
});
