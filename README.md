# My portfolio website

Live at **[jahidulsh.github.io](https://jahidulsh.github.io)**

A 3D desk where every thing is one of my projects. Scroll and the camera moves from one to the next. Each one plays a small animation about the project, and the game console is a real game. The lamp button turns on dark mode.

![A 3D desk with a monitor, network switch, phone, notebook and game console](assets/preview.png)

## Files

| File | What it does |
| :-- | :-- |
| `index.html` | All the text on the page |
| `style.css` | Colours, fonts and layout. The colours are at the top |
| `js/main.js` | Scrolling, dark mode, menu and buttons |
| `js/desk.js` | Camera and the small animation of each project |
| `js/desk-model.js` | The desk model with its light |
| `assets/` | Fonts, photo and preview picture |
| `cv.pdf` | Public CV, without phone number or grades |

## Change something

Open `index.html` in a text editor to change the words. Double-click the file to see the page. There is nothing to install.

## Speed

The light and shadows are painted into the model once in Blender, so the browser only shows them. The 3D stops when nothing moves. On a slow device the page lowers the picture quality before the desk appears. If a device has no 3D, it shows a picture.

## Credits

- [Three.js](https://threejs.org) for 3D, MIT License
- [Red Hat Display and Red Hat Text](https://github.com/RedHatOfficial/RedHatFont) fonts, SIL Open Font License
- The name plate uses [Anek Bangla](https://fonts.google.com/specimen/Anek+Bangla) by Ek Type, SIL Open Font License
- The desk and everything on it were made for this website with code, with help from AI
