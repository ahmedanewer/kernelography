# Third-party components

The site is a static build with no bundler. Third-party code is limited to the
following, and each item is used under its own licence.

## three.js

- Version: 0.160.0
- Use: the 3D motherboard on the machine room page (`assets/js/board3d.js`)
- Loaded at runtime from unpkg through the import map in `index.html`
- Licence: MIT, Copyright © 2010-2024 three.js authors
- Source: https://github.com/mrdoob/three.js

The OrbitControls and RoomEnvironment addons are part of the same package and
carry the same licence.

## Typefaces

No web fonts are downloaded. The site uses the operating system's own serif,
sans-serif and monospace families through CSS font stacks.

## Artwork

The DARKNODE mark in `assets/img/darknode.jpg` is supplied by the site owner.
Every diagram, isometric scene and the 3D board is drawn in code in this
repository: SVG in `assets/js/figures.js`, `assets/js/iso.js`, `assets/js/board.js`
and `assets/js/die.js`; geometry in `assets/js/board3d.js`. No stock images and
no third-party textures are used.
