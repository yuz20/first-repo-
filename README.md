# 3D Car Showcase

An interactive 3D web presentation showcasing different car models (Sedan, SUV, Sports) using Three.js. Features smooth transitions, interactive hotspots, 360° exploration mode, and auto-play functionality.

## Features

- **Multiple Slides**: Three car models with unique descriptions and camera angles
- **Interactive Hotspots**: Click on car parts to see detailed information
- **360° Exploration**: Free orbit camera control to view models from any angle
- **Smooth Transitions**: Animated camera movements and model transitions
- **Auto-Play Mode**: Automatic slide progression every 7 seconds
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Dark theme with elegant, minimal interface
- **Placeholder Support**: Shows placeholder models when .glb files are unavailable

## Technologies Used

- **Three.js** (v0.160.0) - 3D rendering engine
- **GLTFLoader** - Loading 3D models in .glb format
- **OrbitControls** - Camera control for 360° exploration
- **Vanilla JavaScript** - No heavy frameworks required
- **CSS3** - Modern styling with animations

## Project Structure

```
3d-car-showcase/
├── index.html          # Main HTML file
├── styles.css          # Styling and responsive design
├── main.js             # Three.js application logic
├── assets/
│   ├── models/         # Place .glb car models here
│   │   ├── sedan.glb
│   │   ├── suv.glb
│   │   └── sports.glb
│   └── hdr/            # Optional HDR environment maps
│       └── studio.hdr
└── README.md           # This file
```

## Running Locally

The project requires a local web server to run (due to ES6 modules and CORS restrictions).

### Option 1: Python HTTP Server

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

### Option 2: Node.js HTTP Server

```bash
npx http-server .
```

### Option 3: PHP Built-in Server

```bash
php -S localhost:8000
```

Then open your browser and navigate to:
```
http://localhost:8000
```

## Adding 3D Models

1. Place your `.glb` car models in the `assets/models/` directory
2. Name them: `sedan.glb`, `suv.glb`, `sports.glb`
3. If models are missing, the app will display placeholder boxes with "Model Unavailable" message

### Where to Get Free 3D Models

- [Sketchfab](https://sketchfab.com/) - Search for "car" with downloadable .glb format
- [Poly Haven](https://polyhaven.com/) - Free 3D assets
- [TurboSquid](https://www.turbosquid.com/Search/3D-Models/free/car) - Free car models
- [CGTrader](https://www.cgtrader.com/free-3d-models/car) - Free car models

### Model Requirements

- Format: `.glb` (GLTF Binary)
- Recommended size: < 10MB per model
- Recommended polygon count: < 100k triangles for smooth performance
- Models should be centered at origin (0, 0, 0)

## Controls

### Navigation
- **Next/Previous Buttons**: Navigate between car slides
- **Progress Dots**: Click to jump to specific slide
- **Auto-Play Toggle**: Enable/disable automatic slide progression

### Exploration
- **Explore 360° Button**: Enable free camera control
  - **Left Mouse**: Rotate camera around model
  - **Right Mouse**: Pan camera
  - **Scroll Wheel**: Zoom in/out
- **Exit Explore**: Return to default camera view

### Hotspots
- **Hover**: See information about car parts
- **Click**: Display detailed info card

## Customization

### Adding More Slides

Edit `main.js` and add new slide objects to the `slides` array:

```javascript
const slides = [
    {
        id: 'your-car',
        title: 'Your Car Name',
        description: 'Your car description',
        modelUrl: 'assets/models/your-car.glb',
        camera: { position: [3, 1.5, 5], target: [0, 0.7, 0] },
        hotspots: [
            { name: 'Feature', position: [x, y, z], text: 'Feature description' }
        ]
    }
];
```

### Changing Colors

Edit CSS variables in `styles.css`:

```css
:root {
    --bg-dark: #0a0a0f;           /* Background color */
    --accent-color: #00d4ff;       /* Primary accent color */
    --accent-hover: #00b8e6;       /* Hover state color */
}
```

### Adjusting Auto-Play Speed

In `main.js`, find the `startAutoPlay()` function and change the interval:

```javascript
autoPlayInterval = setInterval(() => {
    // ...
}, 7000); // Change 7000 to desired milliseconds
```

## Browser Compatibility

- Chrome 90+ ✅
- Firefox 88+ ✅
- Safari 14+ ✅
- Edge 90+ ✅
- Opera 76+ ✅

Requires WebGL support. The app will display an error message if WebGL is not available.

## Performance Optimization

The application includes several optimizations:

- **Model Caching**: Models are loaded once and cached for instant switching
- **Shadow Optimization**: Configurable shadow quality
- **Responsive Pixel Ratio**: Capped at 2x for performance
- **Efficient Rendering**: Uses `requestAnimationFrame` for smooth 60fps
- **Lazy Loading**: Models load on-demand

### For Mobile Devices

The app automatically adjusts for mobile:
- Simplified UI with hidden text labels
- Touch-friendly button sizes
- Optimized rendering for lower-end devices

## Troubleshooting

### Models Not Loading

1. Check browser console for errors
2. Verify model files exist in `assets/models/`
3. Ensure file names match exactly: `sedan.glb`, `suv.glb`, `sports.glb`
4. Check model file format is `.glb` (not `.gltf`)
5. Try with smaller model files (< 10MB)

### Performance Issues

1. Reduce model polygon count
2. Lower shadow quality in `main.js`
3. Disable shadows on mobile devices
4. Use compressed textures

### WebGL Errors

1. Update graphics drivers
2. Enable hardware acceleration in browser settings
3. Try a different browser
4. Check if WebGL is supported: https://get.webgl.org/

## License

This project is open source and available for personal and commercial use.

## Credits

- **Three.js** - https://threejs.org/
- **Design & Development** - 3D Car Showcase Team

---

Enjoy exploring the 3D Car Showcase! 🚗✨
