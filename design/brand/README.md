# GimmeTheSauce identity

This direction replaces the rejected bottle illustration with a custom
editorial wordmark: ivory GimmeThe, vermilion Sauce, and an ivory G monogram.
The brand name is written as one word with capital G, T and S.

## Files

- `public/brand/gimmethesauce-logo.webp`: lightweight header logo, 1280 × 427.
- `public/brand/gimmethesauce-logo.png`: full-resolution logo download.
- `public/brand/gimmethesauce-icon.png`: square brand icon, 512 × 512.
- `src/app/icon.png`: browser icon, 96 × 96.
- `src/app/apple-icon.png`: home-screen icon, 180 × 180.
- `src/app/opengraph-image.png`: static social preview, 1200 × 630.
- `gimmethesauce-*-master.png`: full-resolution source assets.

Use on a dark background. The header component crops the wordmark's surrounding
canvas through CSS and uses a lighten blend to integrate the dark source into
the page. Do not stretch the lettering or add shadows, badges or bottle artwork.
The compact variant keeps the welcome dialog's actions accessible on mobile.

The logo, monogram and share-image sources were created with the built-in image
generation tool, then resized/compressed for web delivery. They are raster
assets, not vector files. Rejected transparent exports are not used.

The share image is static so messaging-app previews do not depend on runtime
image generation or reading avatar files. Next.js supplies the URL, dimensions,
content type and adjacent alt text through its metadata file convention.

## Final generation prompts

**Wordmark refinement:** Refine the supplied GimmeTheSauce wordmark into a
pristine professional logo, preserving its exact spelling, colors and custom
soft-serif typography. Smooth silhouettes and solid ivory GimmeThe / vermilion
Sauce fills. Solid near-black background. No outlines, speckling, distress,
shadows, bevels, extra words or illustrations.

**Share image:** Premium editorial brand launch poster, 1200:630 aspect ratio.
Preserve the supplied GimmeTheSauce identity on one prominent horizontal line.
Near-black background, ivory and vermilion lettering. Beneath the wordmark:
“AI mentors for app builders.” Bottom left: “gimmethesauce.com”. Top left: small
vermilion dot and “GOOD ADVICE. GREAT COMPANY.” Purposeful negative space; no
bottles, mascots, cards, badges or 3D effects.

**Monogram:** Isolate the custom capital G from the supplied wordmark. Large
ivory G optically centered on solid near-black, filling roughly 76% of height.
Square canvas. Preserve the substantial curved serif silhouette and keep it
legible at favicon size. No other letters, dots, borders, shadows or decoration.
