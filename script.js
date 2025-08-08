class HandDrawingApp {
  constructor() {
    this.video = document.getElementById("video");
    this.handCanvas = document.getElementById("handCanvas");
    this.drawingCanvas = document.getElementById("drawingCanvas");
    this.handCtx = this.handCanvas.getContext("2d");
    this.drawingCtx = this.drawingCanvas.getContext("2d");

    // Drawing state
    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;
    this.currentColor = "#000000";
    this.brushSize = 10;
    this.currentTool = "draw";

    // Hand tracking state
    this.hands = null;
    this.camera = null;
    this.isHandDetected = false;
    this.handLandmarks = [];

    // Gesture controls
    this.lastThumbPosition = null;
    this.gestureCooldown = 0;

    // Debug mode
    this.debugMode = false;

    // Fullscreen state
    this.isFullscreen = false;
    this.fullscreenCanvas = null;
    this.fullscreenCtx = null;

    this.initializeApp();
  }

  async initializeApp() {
    this.setupCanvas();
    this.setupEventListeners();
    this.setupHandTracking();
    this.updateStatus("Ready to start camera");
  }

  setupCanvas() {
    // Set canvas sizes
    const resizeCanvas = () => {
      const container = this.drawingCanvas.parentElement;
      const rect = container.getBoundingClientRect();
      this.drawingCanvas.width = rect.width - 40; // Account for padding
      this.drawingCanvas.height = 300;

      // Set canvas style
      this.drawingCanvas.style.width = "100%";
      this.drawingCanvas.style.height = "300px";
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Set up hand canvas
    const setupHandCanvas = () => {
      const videoContainer = this.video.parentElement;
      const rect = videoContainer.getBoundingClientRect();
      this.handCanvas.width = rect.width;
      this.handCanvas.height = rect.height;
    };

    setupHandCanvas();
    window.addEventListener("resize", setupHandCanvas);

    // Set drawing context properties
    this.drawingCtx.lineCap = "round";
    this.drawingCtx.lineJoin = "round";
    this.drawingCtx.strokeStyle = this.currentColor;
    this.drawingCtx.lineWidth = this.brushSize;
  }

  setupEventListeners() {
    // Button event listeners
    document
      .getElementById("startBtn")
      .addEventListener("click", () => this.startCamera());
    document
      .getElementById("stopBtn")
      .addEventListener("click", () => this.stopCamera());
    document
      .getElementById("clearBtn")
      .addEventListener("click", () => this.clearCanvas());
    document
      .getElementById("saveBtn")
      .addEventListener("click", () => this.saveDrawing());
    document
      .getElementById("debugBtn")
      .addEventListener("click", () => this.toggleDebugMode());
    document
      .getElementById("fullscreenBtn")
      .addEventListener("click", () => this.toggleFullscreen());
    document
      .getElementById("exitFullscreenBtn")
      .addEventListener("click", () => this.exitFullscreen());
    document
      .getElementById("clearFullscreenBtn")
      .addEventListener("click", () => this.clearFullscreenCanvas());
    document
      .getElementById("saveFullscreenBtn")
      .addEventListener("click", () => this.saveFullscreenDrawing());

    // Color palette
    document.querySelectorAll(".color-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document
          .querySelectorAll(".color-btn")
          .forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        this.currentColor = e.target.dataset.color;
        this.drawingCtx.strokeStyle = this.currentColor;
        if (this.fullscreenCtx) {
          this.fullscreenCtx.strokeStyle = this.currentColor;
        }
      });
    });

    // Custom color picker
    document.getElementById("customColor").addEventListener("input", (e) => {
      this.currentColor = e.target.value;
      this.drawingCtx.strokeStyle = this.currentColor;
      if (this.fullscreenCtx) {
        this.fullscreenCtx.strokeStyle = this.currentColor;
      }
      // Update active color button
      document
        .querySelectorAll(".color-btn")
        .forEach((b) => b.classList.remove("active"));
    });

    // Tool buttons
    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document
          .querySelectorAll(".tool-btn")
          .forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        this.currentTool = e.target.dataset.tool;
        this.updateStatus(`Tool: ${this.currentTool}`);
      });
    });

    // Brush size slider
    const brushSlider = document.getElementById("brushSize");
    const brushValue = document.getElementById("brushSizeValue");

    brushSlider.addEventListener("input", (e) => {
      this.brushSize = parseInt(e.target.value);
      brushValue.textContent = this.brushSize;
      this.drawingCtx.lineWidth = this.brushSize;
      if (this.fullscreenCtx) {
        this.fullscreenCtx.lineWidth = this.brushSize;
      }
    });

    // Mouse drawing (for testing)
    this.drawingCanvas.addEventListener("mousedown", (e) =>
      this.startDrawing(e)
    );
    this.drawingCanvas.addEventListener("mousemove", (e) => this.draw(e));
    this.drawingCanvas.addEventListener("mouseup", () => this.stopDrawing());
    this.drawingCanvas.addEventListener("mouseout", () => this.stopDrawing());
  }

  async setupHandTracking() {
    try {
      this.hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        },
      });

      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.3,
      });

      this.hands.onResults((results) => this.onHandResults(results));

      console.log("Hand tracking initialized successfully");
    } catch (error) {
      console.error("Error initializing hand tracking:", error);
      this.updateStatus("Error: Could not initialize hand tracking");
    }
  }

  async startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
      });

      this.video.srcObject = stream;

      // Wait for video to be ready
      await new Promise((resolve) => {
        this.video.onloadedmetadata = () => {
          this.video.play();
          resolve();
        };
      });

      // Set up camera for hand tracking
      this.camera = new Camera(this.video, {
        onFrame: async () => {
          if (this.hands && this.video.readyState >= 2) {
            await this.hands.send({ image: this.video });
          }
        },
        width: 640,
        height: 480,
      });

      this.camera.start();
      this.updateStatus("Camera started - Position your hand");

      // Show stop button and hide start button
      document.getElementById("startBtn").style.display = "none";
      document.getElementById("stopBtn").style.display = "inline-block";

      console.log("Camera started successfully");
    } catch (error) {
      console.error("Error accessing camera:", error);
      this.updateStatus("Error: Could not access camera");
    }
  }

  stopCamera() {
    if (this.camera) {
      this.camera.stop();
      this.camera = null;
    }

    if (this.video.srcObject) {
      const tracks = this.video.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
      this.video.srcObject = null;
    }

    // Clear hand canvas
    this.handCtx.clearRect(0, 0, this.handCanvas.width, this.handCanvas.height);

    // Reset hand tracking state
    this.isHandDetected = false;
    this.handLandmarks = [];
    document.getElementById("handStatus").textContent = "No hand detected";
    document.getElementById("fingerInfo").textContent = "Camera stopped";

    // Show start button and hide stop button
    document.getElementById("startBtn").style.display = "inline-block";
    document.getElementById("stopBtn").style.display = "none";

    this.updateStatus("Camera stopped");
  }

  onHandResults(results) {
    // Clear hand canvas
    this.handCtx.clearRect(0, 0, this.handCanvas.width, this.handCanvas.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      this.isHandDetected = true;
      this.handLandmarks = results.multiHandLandmarks[0];

      // Draw hand landmarks
      this.drawHandLandmarks(results.multiHandLandmarks[0]);

      // Process hand gestures
      this.processHandGestures();

      // Update hand status
      document.getElementById("handStatus").textContent = "Hand detected";
      this.updateFingerInfo();

      console.log(
        "Hand detected:",
        results.multiHandLandmarks[0].length,
        "landmarks"
      );
    } else {
      this.isHandDetected = false;
      this.handLandmarks = [];
      document.getElementById("handStatus").textContent = "No hand detected";
      document.getElementById("fingerInfo").textContent =
        "Position your hand in front of the camera";

      console.log("No hand detected");
    }
  }

  drawHandLandmarks(landmarks) {
    // Draw connections
    const connections = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4], // thumb
      [0, 5],
      [5, 6],
      [6, 7],
      [7, 8], // index finger
      [5, 9],
      [9, 10],
      [10, 11],
      [11, 12], // middle finger
      [9, 13],
      [13, 14],
      [14, 15],
      [15, 16], // ring finger
      [13, 17],
      [17, 18],
      [18, 19],
      [19, 20], // pinky
      [0, 17], // palm
    ];

    // Scale landmarks to canvas size
    const canvasWidth = this.handCanvas.width;
    const canvasHeight = this.handCanvas.height;
    const videoWidth = this.video.videoWidth || 640;
    const videoHeight = this.video.videoHeight || 480;

    this.handCtx.strokeStyle = "#00ff00";
    this.handCtx.lineWidth = 2;

    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];

      if (startPoint && endPoint) {
        const startX = startPoint.x * canvasWidth;
        const startY = startPoint.y * canvasHeight;
        const endX = endPoint.x * canvasWidth;
        const endY = endPoint.y * canvasHeight;

        this.handCtx.beginPath();
        this.handCtx.moveTo(startX, startY);
        this.handCtx.lineTo(endX, endY);
        this.handCtx.stroke();
      }
    });

    // Draw landmarks
    landmarks.forEach((landmark, index) => {
      const x = landmark.x * canvasWidth;
      const y = landmark.y * canvasHeight;

      this.handCtx.fillStyle = index === 8 ? "#ff0000" : "#ffffff"; // Index finger tip in red
      this.handCtx.beginPath();
      this.handCtx.arc(x, y, 4, 0, 2 * Math.PI);
      this.handCtx.fill();
    });
  }

  processHandGestures() {
    if (!this.handLandmarks || this.handLandmarks.length === 0) return;

    const landmarks = this.handLandmarks;

    // Get key finger positions
    const indexTip = landmarks[8]; // Index finger tip
    const thumbTip = landmarks[4]; // Thumb tip
    const thumbBase = landmarks[2]; // Thumb base

    // Check for drawing gesture (index finger extended, others closed)
    const isDrawingGesture = this.isDrawingGesture(landmarks);

    if (isDrawingGesture && indexTip) {
      if (this.isFullscreen) {
        // Map hand position to fullscreen canvas
        const fullscreenX = this.mapHandToFullscreenCanvas(
          indexTip.x,
          indexTip.y
        ).x;
        const fullscreenY = this.mapHandToFullscreenCanvas(
          indexTip.x,
          indexTip.y
        ).y;

        if (!this.isDrawing) {
          this.startFullscreenHandDrawing(fullscreenX, fullscreenY);
        } else {
          this.continueFullscreenHandDrawing(fullscreenX, fullscreenY);
        }
      } else {
        // Map hand position to main canvas
        const canvasX = this.mapHandToCanvas(indexTip.x, indexTip.y).x;
        const canvasY = this.mapHandToCanvas(indexTip.x, indexTip.y).y;

        if (!this.isDrawing) {
          this.startHandDrawing(canvasX, canvasY);
        } else {
          this.continueHandDrawing(canvasX, canvasY);
        }
      }
    } else {
      if (this.isDrawing) {
        this.stopDrawing();
      }
    }

    // Process thumb gestures for tool controls
    this.processThumbGestures(thumbTip, thumbBase);
  }

  isDrawingGesture(landmarks) {
    // Check if index finger is extended and others are closed
    const fingerTips = [8, 12, 16, 20]; // Index, middle, ring, pinky tips
    const fingerBases = [6, 10, 14, 18]; // Index, middle, ring, pinky bases

    let indexExtended = false;
    let othersClosed = true;

    // Check if index finger is extended
    if (landmarks[8] && landmarks[6]) {
      indexExtended = landmarks[8].y < landmarks[6].y;
    }

    // Check if other fingers are closed
    for (let i = 1; i < fingerTips.length; i++) {
      if (landmarks[fingerTips[i]] && landmarks[fingerBases[i]]) {
        if (landmarks[fingerTips[i]].y < landmarks[fingerBases[i]].y) {
          othersClosed = false;
          break;
        }
      }
    }

    return indexExtended && othersClosed;
  }

  processThumbGestures(thumbTip, thumbBase) {
    if (!thumbTip || !thumbBase) return;

    // Calculate thumb angle relative to base for more precise gesture detection
    const thumbAngle = Math.atan2(
      thumbTip.y - thumbBase.y,
      thumbTip.x - thumbBase.x
    );
    const thumbAngleDegrees = (thumbAngle * 180) / Math.PI;

    // More precise thumb gesture detection
    const thumbUp = thumbAngleDegrees < -45 && thumbAngleDegrees > -135; // Thumb pointing up
    const thumbDown = thumbAngleDegrees > 45 && thumbAngleDegrees < 135; // Thumb pointing down

    // Add cooldown to prevent rapid tool changes
    if (this.gestureCooldown > 0) {
      this.gestureCooldown--;
      return;
    }

    // Only trigger if thumb is clearly up or down, not neutral
    if (thumbUp && this.lastThumbPosition !== "up") {
      this.cycleColors();
      this.gestureCooldown = 60; // Increased cooldown to 60 frames
      this.lastThumbPosition = "up";
      console.log("Thumb up gesture detected - Color changed");
    } else if (thumbDown && this.lastThumbPosition !== "down") {
      this.cycleBrushSizes();
      this.gestureCooldown = 60; // Increased cooldown to 60 frames
      this.lastThumbPosition = "down";
      console.log("Thumb down gesture detected - Brush size changed");
    } else if (!thumbUp && !thumbDown) {
      // Reset position when thumb is neutral
      this.lastThumbPosition = null;
    }
  }

  cycleColors() {
    const colors = [
      "#000000",
      "#ff0000",
      "#00ff00",
      "#0000ff",
      "#ffff00",
      "#ff00ff",
      "#00ffff",
      "#ffffff",
    ];
    const currentIndex = colors.indexOf(this.currentColor);
    const nextIndex = (currentIndex + 1) % colors.length;
    this.currentColor = colors[nextIndex];

    // Update UI
    document.querySelectorAll(".color-btn").forEach((btn) => {
      btn.classList.remove("active");
      if (btn.dataset.color === this.currentColor) {
        btn.classList.add("active");
      }
    });

    this.drawingCtx.strokeStyle = this.currentColor;
    if (this.fullscreenCtx) {
      this.fullscreenCtx.strokeStyle = this.currentColor;
    }
    this.updateStatus(`Color changed to ${this.currentColor}`);
  }

  cycleBrushSizes() {
    const sizes = [5, 10, 15, 20, 30, 40];
    const currentIndex = sizes.indexOf(this.brushSize);
    const nextIndex = (currentIndex + 1) % sizes.length;
    this.brushSize = sizes[nextIndex];

    // Update UI
    document.getElementById("brushSize").value = this.brushSize;
    document.getElementById("brushSizeValue").textContent = this.brushSize;
    this.drawingCtx.lineWidth = this.brushSize;
    if (this.fullscreenCtx) {
      this.fullscreenCtx.lineWidth = this.brushSize;
    }

    this.updateStatus(`Brush size: ${this.brushSize}`);
  }

  mapHandToCanvas(handX, handY) {
    // Map hand coordinates to canvas coordinates
    const canvasRect = this.drawingCanvas.getBoundingClientRect();
    const videoRect = this.video.getBoundingClientRect();

    // Calculate mapping from video to canvas
    const canvasX = handX * canvasRect.width;
    const canvasY = handY * canvasRect.height;

    return { x: canvasX, y: canvasY };
  }

  mapHandToFullscreenCanvas(handX, handY) {
    // Map hand coordinates to fullscreen canvas coordinates
    const fullscreenRect = this.fullscreenCanvas.getBoundingClientRect();

    // Calculate mapping from video to fullscreen canvas
    const fullscreenX = handX * fullscreenRect.width;
    const fullscreenY = handY * fullscreenRect.height;

    return { x: fullscreenX, y: fullscreenY };
  }

  startHandDrawing(x, y) {
    this.isDrawing = true;
    this.lastX = x;
    this.lastY = y;
    this.updateStatus("Drawing started");
  }

  continueHandDrawing(x, y) {
    if (!this.isDrawing) return;

    this.drawingCtx.beginPath();
    this.drawingCtx.moveTo(this.lastX, this.lastY);
    this.drawingCtx.lineTo(x, y);
    this.drawingCtx.stroke();

    this.lastX = x;
    this.lastY = y;
  }

  startFullscreenHandDrawing(x, y) {
    this.isDrawing = true;
    this.lastX = x;
    this.lastY = y;
    this.updateStatus("Fullscreen drawing started");
  }

  continueFullscreenHandDrawing(x, y) {
    if (!this.isDrawing) return;

    this.fullscreenCtx.beginPath();
    this.fullscreenCtx.moveTo(this.lastX, this.lastY);
    this.fullscreenCtx.lineTo(x, y);
    this.fullscreenCtx.stroke();

    this.lastX = x;
    this.lastY = y;
  }

  startDrawing(e) {
    this.isDrawing = true;
    const rect = this.drawingCanvas.getBoundingClientRect();
    this.lastX = e.clientX - rect.left;
    this.lastY = e.clientY - rect.top;
  }

  draw(e) {
    if (!this.isDrawing) return;

    const rect = this.drawingCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.drawingCtx.beginPath();
    this.drawingCtx.moveTo(this.lastX, this.lastY);
    this.drawingCtx.lineTo(x, y);
    this.drawingCtx.stroke();

    this.lastX = x;
    this.lastY = y;
  }

  stopDrawing() {
    this.isDrawing = false;
  }

  clearCanvas() {
    this.drawingCtx.clearRect(
      0,
      0,
      this.drawingCanvas.width,
      this.drawingCanvas.height
    );
    this.updateStatus("Canvas cleared");
  }

  saveDrawing() {
    const link = document.createElement("a");
    link.download = "hand-drawing.png";
    link.href = this.drawingCanvas.toDataURL();
    link.click();
    this.updateStatus("Drawing saved");
  }

  updateStatus(message) {
    const statusElement = document.querySelector(".status-text");
    if (statusElement) {
      statusElement.textContent = message;
    }
  }

  updateFingerInfo() {
    if (!this.handLandmarks || this.handLandmarks.length === 0) return;

    const landmarks = this.handLandmarks;
    const indexTip = landmarks[8];
    const thumbTip = landmarks[4];

    let info = "";
    if (indexTip) {
      info += `Index finger: (${indexTip.x.toFixed(2)}, ${indexTip.y.toFixed(
        2
      )})<br>`;
    }
    if (thumbTip) {
      info += `Thumb: (${thumbTip.x.toFixed(2)}, ${thumbTip.y.toFixed(2)})<br>`;
    }

    document.getElementById("fingerInfo").innerHTML = info;
  }

  toggleDebugMode() {
    this.debugMode = !this.debugMode;
    const debugBtn = document.getElementById("debugBtn");
    debugBtn.textContent = this.debugMode ? "Debug: ON" : "Debug Mode";
    debugBtn.style.background = this.debugMode ? "#ff6b6b" : "";

    if (this.debugMode) {
      this.updateStatus("Debug mode enabled - Check console for details");
      console.log("Debug mode enabled");
      console.log("Hand tracking state:", {
        hands: !!this.hands,
        camera: !!this.camera,
        videoReady: this.video.readyState,
        handDetected: this.isHandDetected,
        landmarks: this.handLandmarks.length,
      });
    } else {
      this.updateStatus("Debug mode disabled");
    }
  }

  toggleFullscreen() {
    if (!this.isFullscreen) {
      this.enterFullscreen();
    } else {
      this.exitFullscreen();
    }
  }

  enterFullscreen() {
    if (!this.video.srcObject) {
      this.updateStatus("Please start camera first");
      return;
    }

    this.isFullscreen = true;
    const overlay = document.getElementById("fullscreenOverlay");
    const fullscreenVideo = document.getElementById("fullscreenVideo");
    const fullscreenCanvas = document.getElementById("fullscreenCanvas");

    // Set up fullscreen video
    fullscreenVideo.srcObject = this.video.srcObject;
    fullscreenVideo.play();

    // Set up fullscreen canvas
    this.fullscreenCanvas = fullscreenCanvas;
    this.fullscreenCtx = fullscreenCanvas.getContext("2d");
    this.fullscreenCtx.lineCap = "round";
    this.fullscreenCtx.lineJoin = "round";
    this.fullscreenCtx.strokeStyle = this.currentColor;
    this.fullscreenCtx.lineWidth = this.brushSize;

    // Set canvas size to match video
    const resizeFullscreenCanvas = () => {
      fullscreenCanvas.width = window.innerWidth;
      fullscreenCanvas.height = window.innerHeight;
    };
    resizeFullscreenCanvas();
    window.addEventListener("resize", resizeFullscreenCanvas);

    // Remove any existing event listeners to prevent duplicates
    fullscreenCanvas.removeEventListener(
      "mousedown",
      this.startFullscreenDrawing
    );
    fullscreenCanvas.removeEventListener("mousemove", this.drawFullscreen);
    fullscreenCanvas.removeEventListener("mouseup", this.stopDrawing);
    fullscreenCanvas.removeEventListener("mouseout", this.stopDrawing);

    // Add drawing event listeners for mouse with proper binding
    this.startFullscreenDrawing = this.startFullscreenDrawing.bind(this);
    this.drawFullscreen = this.drawFullscreen.bind(this);
    this.stopDrawing = this.stopDrawing.bind(this);

    fullscreenCanvas.addEventListener("mousedown", this.startFullscreenDrawing);
    fullscreenCanvas.addEventListener("mousemove", this.drawFullscreen);
    fullscreenCanvas.addEventListener("mouseup", this.stopDrawing);
    fullscreenCanvas.addEventListener("mouseout", this.stopDrawing);

    // Ensure canvas is clickable
    fullscreenCanvas.style.pointerEvents = "auto";
    fullscreenCanvas.style.cursor = "crosshair";

    // Show overlay
    overlay.style.display = "flex";
    this.updateStatus("Fullscreen mode - Use hand gestures or mouse to draw");
  }

  exitFullscreen() {
    this.isFullscreen = false;
    const overlay = document.getElementById("fullscreenOverlay");
    overlay.style.display = "none";

    // Clear fullscreen canvas
    if (this.fullscreenCtx) {
      this.fullscreenCtx.clearRect(
        0,
        0,
        this.fullscreenCanvas.width,
        this.fullscreenCanvas.height
      );
    }

    this.fullscreenCanvas = null;
    this.fullscreenCtx = null;
    this.updateStatus("Exited fullscreen mode");
  }

  startFullscreenDrawing(e) {
    console.log("Fullscreen drawing started", e.clientX, e.clientY);
    this.isDrawing = true;
    const rect = this.fullscreenCanvas.getBoundingClientRect();
    this.lastX = e.clientX - rect.left;
    this.lastY = e.clientY - rect.top;
    console.log("Drawing coordinates:", this.lastX, this.lastY);
  }

  drawFullscreen(e) {
    if (!this.isDrawing) return;

    const rect = this.fullscreenCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (this.fullscreenCtx) {
      this.fullscreenCtx.beginPath();
      this.fullscreenCtx.moveTo(this.lastX, this.lastY);
      this.fullscreenCtx.lineTo(x, y);
      this.fullscreenCtx.stroke();
    }

    this.lastX = x;
    this.lastY = y;
  }

  clearFullscreenCanvas() {
    if (this.fullscreenCtx) {
      this.fullscreenCtx.clearRect(
        0,
        0,
        this.fullscreenCanvas.width,
        this.fullscreenCanvas.height
      );
    }
    this.updateStatus("Fullscreen canvas cleared");
  }

  saveFullscreenDrawing() {
    if (!this.fullscreenCanvas) return;

    const link = document.createElement("a");
    link.download = "fullscreen-drawing.png";
    link.href = this.fullscreenCanvas.toDataURL();
    link.click();
    this.updateStatus("Fullscreen drawing saved");
  }
}

// Initialize the app when the page loads
document.addEventListener("DOMContentLoaded", () => {
  new HandDrawingApp();
});
