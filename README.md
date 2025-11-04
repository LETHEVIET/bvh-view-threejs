# BVH Viewer - Three.js + React + Vite

A modern web-based BVH (Biovision Hierarchy) motion capture file viewer built with Three.js, React, and Vite. This project is a port of [orangeduck/BVHView](https://github.com/orangeduck/BVHView) from C/raylib to a modern web stack.

![BVH Viewer](https://img.shields.io/badge/BVH-Viewer-blue)
![Three.js](https://img.shields.io/badge/Three.js-0.181.0-green)
![React](https://img.shields.io/badge/React-19.1-blue)
![Vite](https://img.shields.io/badge/Vite-7.1-purple)

## Features

- **BVH File Parser**: Complete JavaScript implementation of BVH file format parsing
- **3D Visualization**: Real-time skeleton rendering using Three.js with forward kinematics
- **Animation Playback**: Smooth animation playback with adjustable speed control
- **Interactive 3D View**: Orbit controls for easy navigation around the skeleton
- **Skeleton Hierarchy Display**: Tree view of joint structure with channel information
- **Motion Info**: Display of frame count, frame time, and animation duration
- **Modern UI**: Clean, dark-themed interface with file upload support

## What is BVH?

BVH (Biovision Hierarchy) is a file format for storing motion capture data. It consists of:
- **HIERARCHY**: Defines the skeleton structure with joints and their relationships
- **MOTION**: Contains animation frames with position and rotation data

## Tech Stack

- **[Three.js](https://threejs.org/)**: 3D graphics library
- **[React Three Fiber](https://docs.pmnd.rs/react-three-fiber)**: React renderer for Three.js
- **[React Three Drei](https://github.com/pmndrs/drei)**: Helper components for React Three Fiber
- **[React](https://react.dev/)**: UI framework
- **[Vite](https://vite.dev/)**: Build tool and dev server

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Usage

1. **Open the application** in your browser (usually http://localhost:5173)
2. **Load a BVH file** using the file upload button
3. **View the skeleton** in the 3D viewer
4. **Control playback** with the Play/Pause and Reset buttons
5. **Adjust speed** using the playback speed slider
6. **Navigate** the 3D view by clicking and dragging (orbit controls)

A sample BVH file is included in `public/sample.bvh` for testing.

## Project Structure

```
bvh-view-threejs/
├── src/
│   ├── components/
│   │   └── BVHViewer.jsx       # Three.js 3D viewer component
│   ├── utils/
│   │   └── bvhParser.js        # BVH file parser
│   ├── App.jsx                 # Main application component
│   ├── App.css                 # Application styles
│   ├── index.css               # Global styles
│   └── main.jsx                # Application entry point
├── public/
│   └── sample.bvh              # Sample BVH file
└── package.json
```

## How It Works

### BVH Parser (`src/utils/bvhParser.js`)

The parser reads BVH files in two phases:
1. **Hierarchy Parsing**: Builds a tree structure of joints with offsets and channels
2. **Motion Parsing**: Reads frame data and stores animation values

### Skeleton Renderer (`src/components/BVHViewer.jsx`)

The renderer uses:
- **Forward Kinematics**: Calculates world positions from local transforms
- **Bone Visualization**: Renders cylinders between joints
- **Joint Visualization**: Spheres at connection points
- **Animation Loop**: Updates skeleton pose each frame using React Three Fiber's `useFrame`

### Main Application (`src/App.jsx`)

The app provides:
- File upload handling
- Animation state management (play/pause, speed, current frame)
- UI controls and information display
- Skeleton hierarchy tree view

## Features vs Original BVHView

This web version provides similar functionality to the original C implementation:

| Feature | Original (C/raylib) | This Version (Web/Three.js) |
|---------|--------------------|-----------------------------|
| BVH Parsing | ✓ | ✓ |
| Skeleton Rendering | ✓ (Capsules) | ✓ (Cylinders + Spheres) |
| Animation Playback | ✓ | ✓ |
| Speed Control | ✓ | ✓ |
| 3D Camera Controls | ✓ | ✓ (Orbit Controls) |
| Platform | Windows/Linux | Web (All Platforms) |
| File Loading | Command Line | Browser Upload |

## Finding BVH Files

You can find BVH motion capture files from:
- [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu/)
- [AcclaimVault](https://www.acclaimvault.com/)
- Various motion capture repositories online

## License

This project is open source. The original BVHView by orangeduck is also open source.

## Credits

- Inspired by [orangeduck/BVHView](https://github.com/orangeduck/BVHView)
- Built with Three.js, React, and Vite
- BVH format specification from Biovision

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## Future Enhancements

- [ ] Add interpolation modes (linear, cubic)
- [ ] Export animation to other formats
- [ ] Multiple camera presets
- [ ] Bone length visualization options
- [ ] Timeline scrubbing
- [ ] Multiple BVH file comparison
