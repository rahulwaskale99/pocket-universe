<p align="center"><a href="https://github.com/rahulwaskale99"><img src="https://raw.githubusercontent.com/rahulwaskale99/rahulwaskale99/main/gallery/signature.svg" width="145" alt="waskel_ji"></a><br><sub>pocket-universe &nbsp; · &nbsp; <a href="https://rahulwaskale99.github.io/stressframe/?guide=pocket-universe">Quick start &amp; optional AI help</a></sub></p>

# Pocket Universe

Built by [waskel_ji](https://github.com/rahulwaskale99) · **[Open live demo](https://rahulwaskale99.github.io/pocket-universe/)** · **[View all 5 screenshots](https://rahulwaskale99.github.io/pocket-universe/screenshots/)**

## Screenshots

[![Black Hole — a glowing disk curves around the shadow of the black hole](https://rahulwaskale99.github.io/pocket-universe/images/black-hole.jpg)](https://rahulwaskale99.github.io/pocket-universe/screenshots/#black-hole)

| Ringed Planet | Spiral Galaxy |
| --- | --- |
| [![A blue planet with rings and two moons](https://rahulwaskale99.github.io/pocket-universe/images/ringed-planet.jpg)](https://rahulwaskale99.github.io/pocket-universe/screenshots/#ringed-planet) | [![A galaxy with 95,000 stars](https://rahulwaskale99.github.io/pocket-universe/images/spiral-galaxy.jpg)](https://rahulwaskale99.github.io/pocket-universe/screenshots/#spiral-galaxy) |
| **Red Giant** | **Stardust** |
| [![Glowing loops on the surface of a red giant](https://rahulwaskale99.github.io/pocket-universe/images/red-giant.jpg)](https://rahulwaskale99.github.io/pocket-universe/screenshots/#red-giant) | [![The name waskel_ji written in 41,000 stars](https://rahulwaskale99.github.io/pocket-universe/images/stardust.jpg)](https://rahulwaskale99.github.io/pocket-universe/screenshots/#stardust) |

Select a screenshot to see it at full size in the [gallery](https://rahulwaskale99.github.io/pocket-universe/screenshots/).

## Try it

Drag to orbit a black hole. Press **Space** to fly to the next scene, or choose **Create in stars** to turn your handwriting into 41,000 moving points of light.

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

Download [index.html](https://raw.githubusercontent.com/rahulwaskale99/pocket-universe/main/index.html) and open it in a browser with WebGL 2 enabled. The graphics, audio, and drawing tools run locally. The screenshots are separate from the app.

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
