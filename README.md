# Atul and Shreya: wedding invitation

A plain website with no build step. `index.html` is the page.

## Deploy on Vercel
1. Unzip. In a terminal inside the folder run `npx vercel --prod`, or push the folder to GitHub and import it in Vercel. Framework preset: **Other**. Build command: none.
2. In `index.html`, replace `YOUR-SITE.vercel.app` with your real address and deploy again. This makes the picture appear when the link is shared on WhatsApp.

## Personal invitations
Open `your-address/links.html`, type guest names, and send each one a link with their name on the doors.

## Your own videos, images and music
Put files in `media/`, then write the path in `config.js`, for example `haldi: 'media/haldi.mp4'`. Anything left as `''` keeps the built-in artwork.

- Videos: MP4 (H.264), 5 to 8 seconds, looping, under 3 MB each. Sound is ignored.
- Images: JPG or WebP, under 400 KB each.
- Windows and couple portrait: 3:4 portrait. Courtyard: 9:16 portrait. Keep the subject in the middle, because the arch trims the top corners.
- The couple in the letter is drawn and animated in code. To use your own illustration instead, export it with a transparent background and set `cutout` in `config.js`.
- Use music you have the right to publish.

### Prompts
Add this to the end of every prompt so the set matches:

> Rajasthani miniature painting style, flat gouache with fine gold outlines, peacock teal, rani pink and marigold palette, symmetrical, locked camera, gentle seamless loop, no text

- **courtyard** (9:16): Dawn over a grand white Rajasthani lake palace seen from its marble courtyard, pink and gold sky, birds rising, slow ripples, petals drifting
- **ganpati** (3:4): Brass Ganesha idol with marigold garlands, painted clay pots and a kalash with mango leaves, small lamps flickering, morning light
- **haldi** (3:4): Brass bowl heaped with turmeric paste, marigold strings swaying above, yellow petals falling, bright noon light
- **sangeet** (3:4): Decorated dholak on a carpet in a palace courtyard at dusk, strings of lights twinkling, women in colourful lehengas dancing in the distance
- **nikasi** (3:4): Decorated white horse with a gold and red saddle under a royal umbrella, marigold petals falling, soft morning light
- **blessings** (3:4): Silver thali with an Indian vegetarian feast in small bowls, steam rising, ringed with marigolds, palace garden behind
- **lagna** (3:4): Wedding mandap with marigold pillars and flowing drapes, sacred fire burning in the centre, two garlands resting on a tray, golden afternoon light

### The couple illustration
Use this one on its own, with your photo of them as the reference. Export as PNG with a transparent background, then set `cutout` in `config.js`.

> Cute 3D animated-film style illustration of this Indian couple, big expressive eyes, warm smiles. She has long dark wavy hair and wears a dark red bridal lehenga with gold zari embroidery, matching dupatta over her head, maang tikka, choker, jhumkas and red bangles. He has a short swept-back quiff, short, light trimmed beard and black rectangular glasses, and wears a cream sherwani with subtle gold embroidery, pearl mala and a dark red stole. Standing close, holding hands, facing the viewer, shown from the knees up, soft golden light, plain transparent background, no text
