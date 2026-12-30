# My portfolio website

Live at **[jahidulsh.github.io](https://jahidulsh.github.io)**

A 3D desk where every thing is one of my projects. Scroll and the camera moves from one to the next. Each one plays a small animation, and each one works when you click it: my hand follows your mouse or finger, touches the thing, and then it works. The lamp button turns on dark mode.

| Object | What you can do |
| :-- | :-- |
| Network cables | Cut or repair a cable and watch the messages find another way |
| Phone | Click the map to plan a 3-day route |
| QR card | Check in. A second check-in is refused |
| Two boxes | Check which one is genuine, then claim it |
| Notebook and bell | Tick tasks and ring the reminder |
| Game console | Play Maze or Brick Buster with the console buttons, arrow keys or a finger |
| Two trays | Type a message and the real spam model sorts it |
| Receipt printer | Print bills with the prices and discounts of SmartBill |
| Monitor | See your own file as a picture, or control a squat |

![A 3D desk with a monitor, network switch, phone, notebook and game console](assets/preview.png)

## Files

| File | What it does |
| :-- | :-- |
| `index.html` | All the text on the page |
| `style.css` | Colours, fonts and layout. The colours are at the top |
| `js/main.js` | Scrolling, dark mode, menu and buttons |
| `js/desk.js` | Camera, the small animation of each project, and what the hands do |
| `js/hands.js` | How the hands move and bend |
| `js/hands-model.js` | The hands, made by script |
| `js/desk-model.js` | The desk model with its light |
| `js/spam-model.js` | The spam model of the SMS project as numbers. It gives the same answer as the notebook on all 1,034 test messages |
| `assets/` | Fonts, photo, preview picture and the moving figures |
| `cv.pdf` | Public CV, without phone number or grades |

## Change something

Open `index.html` in a text editor to change the words. Double-click the file to see the page. There is nothing to install.

## Speed

The light and shadows are painted into the model once in Blender, so the browser only shows them. The 3D stops when nothing moves. On a slow device the page lowers the picture quality before the desk appears. Files and messages that a visitor tries stay in the browser. If a device has no 3D, it shows a picture.

## Credits

- [Three.js](https://threejs.org) for 3D, MIT License
- [Red Hat Display and Red Hat Text](https://github.com/RedHatOfficial/RedHatFont) fonts, SIL Open Font License
- The name plate uses [Anek Bangla](https://fonts.google.com/specimen/Anek+Bangla) by Ek Type, SIL Open Font License
- Spam model training data: [SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) by Tiago A. Almeida and José María Gómez Hidalgo
- The hands use the open hand model of [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles), MIT License. Arm, sleeve and watch were added by script
- The desk and everything on it were made for this website with code, with help from AI
