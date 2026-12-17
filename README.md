# Pocket Universe

Built by [rahulwaskel](https://github.com/rahulwaskale99) · **[Open the live demo](https://rahulwaskale99.github.io/pocket-universe/)**

Drag to orbit a black hole. Press **Space** to fly to the next scene, or choose **Create in stars** to turn your handwriting into 41,000 moving points of light.

[![A black hole with a glowing accretion disk, shown in the Pocket Universe interface](images/black-hole.jpg)](https://rahulwaskale99.github.io/pocket-universe/)

## Explore the scenes

| Ringed Planet | Spiral Galaxy |
| --- | --- |
| ![A blue planet with sweeping rings and two moons](images/ringed-planet.jpg) | ![A spiral galaxy of 95,000 individual stars](images/spiral-galaxy.jpg) |
| **Red Giant** | **Stardust** |
| ![Fiery loops above the surface of a red giant](images/red-giant.jpg) | ![The name rahulwaskel written in blue and violet stars](images/stardust.jpg) |

## Try it

Turn on sound and click across the sky from left to right. Each ripple plays a different note. Drag the time slider below zero to reverse the motion, or pause to frame a wallpaper.

| Action | Control |
| --- | --- |
| Orbit and zoom | Drag, then scroll or pinch |
| Send a ripple | Click or tap |
| Reset the view | Double-click or **R** |
| Switch scenes | **1–5**, **←**, **→** or **Space** |
| Type or draw in stars | **C** |
| Pause or resume | **P** |
| Toggle sound | **M** |
| Hide controls or enter fullscreen | **H** or **F** |
| Save a PNG wallpaper | **S** |
| See all controls | **?** |

## Run offline

Download [index.html](https://raw.githubusercontent.com/rahulwaskale99/pocket-universe/main/index.html) and open it in a browser with WebGL 2 enabled. The graphics, audio, and drawing tools run locally. The screenshots are only for this README.

## How it works

- WebGL 2 shaders generate the space scenes. The black hole uses a lookup table of light paths to bend the starfield and reveal the far side of the disk.
- The galaxy uses 95,000 particles. Stardust samples a canvas drawing or text mask and places 41,000 particles inside the shape.
- The Web Audio API synthesizes the ambient music and the notes triggered by each ripple.

The scenes are artistic visualizations. Their colors, motion, and relative sizes are stylized.

## Development

Edit the JavaScript, CSS, HTML, or GLSL files in [src](src/), then rebuild the standalone page with Node.js.

```sh
node build.mjs
```

The build uses only Node.js built-in modules. Commit the resulting `index.html` alongside the source changes to update GitHub Pages.
