# Ansh Vardhan portfolio

Static site, no build step. Font: Rajdhani (self-hosted in /fonts). Light theme only: white with blue and black.

## Deploy
- vercel.com/new, drag this folder in, framework preset "Other", no build command.
- Or: npm i -g vercel, then `vercel --prod` inside this folder.

## After deploy
Change og:image in index.html to the full address, for example https://yourname.vercel.app/assets/og.png, so LinkedIn and WhatsApp show the preview card.

## Change the blue
All colors are tokens at the top of styles.css (--cobalt, --navy, --glaze, --bg2, --ink). Swap the hex values there and the whole site follows.
