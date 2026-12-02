# metaflush

Strip hidden GPS, camera, and device metadata from your photos right in your browser.

Lossless, private, and nothing gets uploaded. Your pixels stay untouched.

**[Try it live at metaflush.app](https://metaflush.app)**

![metaflush browser-side lossless EXIF and GPS metadata stripper](screenshots/hero.png)

## What it does
- **Lossless scrub:** Removes EXIF, GPS, XMP, IPTC, and camera tags directly from the binary file without re-encoding.
- **100% in your browser:** Core stripper (`src/lib/services/metadataService.js`) runs locally with zero server uploads.
- **Four built-in themes:** Switch between Clean, Porcelain, Kraft, and Lavender.

## Run it locally
```bash
git clone https://github.com/pibulus/metaflush.git
cd metaflush
npm install
npm run dev
```

Runs at `http://localhost:3004`. Companion tool: [metasplash](https://github.com/pibulus/metasplash) for signing your art.

## License
[MIT](LICENSE). Built by [Pablo](https://madebypablo.app) in Melbourne and Bangkok.
