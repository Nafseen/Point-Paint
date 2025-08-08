# Hand Drawing App

A modern HTML5 application that uses hand tracking via camera to create digital drawings. Built with MediaPipe Hands for real-time hand detection and gesture recognition.

## Features

### 🎨 Drawing Capabilities
- **Hand Tracking Drawing**: Use your index finger to draw on the canvas
- **Mouse Drawing**: Fallback drawing with mouse for testing
- **Multiple Colors**: 8 different colors including black, white, and rainbow colors
- **Adjustable Brush Size**: Slider control from 1-50 pixels
- **Drawing Tools**: Draw and eraser modes

### 🤚 Hand Gesture Controls
- **Index Finger Drawing**: Extend your index finger while keeping other fingers closed to draw
- **Thumb Up Gesture**: Cycle through different colors
- **Thumb Down Gesture**: Cycle through different brush sizes
- **Real-time Hand Visualization**: See your hand landmarks overlaid on the camera feed

### 🎯 Interface Features
- **Dual View**: Camera feed with hand tracking + drawing canvas side by side
- **Status Indicators**: Real-time feedback on hand detection and drawing status
- **Modern UI**: Clean, minimal interface with glassmorphism design
- **Responsive Design**: Works on desktop and mobile devices
- **Save Functionality**: Download your drawings as PNG files

## How to Use

### Getting Started
1. Open `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)
2. Click "Start Camera" to enable camera access
3. Allow camera permissions when prompted
4. Position your hand in front of the camera

### Drawing with Your Hand
1. **Start Drawing**: Extend your index finger while keeping other fingers closed
2. **Move Your Hand**: Move your hand to control the drawing position
3. **Stop Drawing**: Close your index finger or move your hand away

### Gesture Controls
- **Thumb Up**: Point your thumb upward to cycle through colors
- **Thumb Down**: Point your thumb downward to cycle through brush sizes
- **Cooldown**: Gestures have a 1-second cooldown to prevent accidental changes

### Manual Controls
- **Color Palette**: Click on color buttons to change drawing color
- **Brush Size Slider**: Drag the slider to adjust brush thickness
- **Tool Buttons**: Switch between draw and eraser modes
- **Clear Canvas**: Remove all drawings from the canvas
- **Save Drawing**: Download your artwork as a PNG file

## Technical Details

### Technologies Used
- **HTML5 Canvas**: For drawing functionality
- **MediaPipe Hands**: Real-time hand tracking and landmark detection
- **WebRTC**: Camera access and video streaming
- **CSS3**: Modern styling with glassmorphism effects
- **Vanilla JavaScript**: No frameworks required

### Hand Tracking
- **21 Landmarks**: Tracks 21 points on each hand
- **Gesture Recognition**: Detects finger positions and movements
- **Real-time Processing**: 30fps hand tracking
- **Single Hand**: Optimized for single hand tracking

### Browser Compatibility
- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## File Structure
```
Projet-1/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Troubleshooting

### Camera Not Working
- Ensure you're using HTTPS or localhost (required for camera access)
- Check browser permissions for camera access
- Try refreshing the page and allowing permissions again

### Hand Not Detected
- Ensure good lighting conditions
- Position your hand clearly in the camera view
- Keep your hand at a reasonable distance from the camera
- Try different hand positions

### Drawing Issues
- Make sure only your index finger is extended for drawing
- Keep other fingers closed
- Move your hand slowly for better tracking
- Use the mouse as a fallback if hand tracking isn't working

## Performance Tips

1. **Good Lighting**: Ensure your hand is well-lit for better tracking
2. **Stable Camera**: Keep your camera steady for consistent tracking
3. **Clear Background**: Avoid cluttered backgrounds behind your hand
4. **Optimal Distance**: Keep your hand 20-40cm from the camera
5. **Smooth Movements**: Move your hand smoothly for better drawing accuracy

## Future Enhancements

- Multiple hand support
- More gesture controls
- Brush styles and effects
- Undo/redo functionality
- Drawing history
- Social sharing features
- Custom color picker
- Different canvas sizes

## License

This project is open source and available under the MIT License.

## Credits

- **MediaPipe**: Hand tracking technology by Google
- **HTML5 Canvas**: Drawing capabilities
- **WebRTC**: Camera access and video streaming 