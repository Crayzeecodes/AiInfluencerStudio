# Ai Influencer Studio — Setup Guide

100% local, free forever. No paid APIs. Images never leave your computer.

---

## Step 1 — Install Homebrew (if not installed)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

---

## Step 2 — Install Python & Node

```bash
brew install python@3.10
brew install node
```

---

## Step 3 — Install ComfyUI

```bash
cd ~/
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI
pip3 install -r requirements.txt
```

---

## Step 4 — Download Realistic Vision v6

1. Go to: https://civitai.com/models/4201
2. Download **"Realistic Vision V6.0 B1"** (`.safetensors` file)
3. Move it to: `~/ComfyUI/models/checkpoints/`

The filename must match **exactly** what's in your checkpoints folder (e.g. `realisticVisionV60B1_v51HyperVAE.safetensors`).

> **Important:** The app loads available models automatically from ComfyUI. Open **Settings** after starting ComfyUI to pick the correct checkpoint.

---

## Step 5 — Start ComfyUI

```bash
cd ~/ComfyUI
python3 main.py --listen 0.0.0.0 --port 8188
```

ComfyUI will be available at: http://localhost:8188

Keep this terminal running while generating images.

---

## Step 6 — Start Ai Influencer Studio

Open a **new terminal**:

```bash
cd /Users/zeeshankhan/Documents/Projects/AiInfluencerWeb
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

---

## Step 7 — Open App

Go to **http://localhost:3000** in your browser.

- **App:** http://localhost:3000
- **ComfyUI:** http://localhost:8188

---

## Default Influencer: Zafina

Zafina is pre-loaded with these settings:

| Attribute | Value |
|-----------|-------|
| Name | Zafina |
| Age | 25 |
| Ethnicity | South Asian |
| Skin tone | Light warm olive |
| Hair | Long black straight |
| Eyes | Large almond hazel |
| Style | Candid iPhone-style, natural & photorealistic |
| Base prompt | RAW photo, zafina, 25 year old south asian woman, light warm olive skin, natural skin texture with pores, sharp jawline, high cheekbones, large almond hazel eyes, thick arched eyebrows, long black straight hair, full lips nude gloss, real woman, candid natural pose, not a model pose, photorealistic, shot on iPhone 15 Pro, natural lighting, f1.8 aperture, shallow depth of field, cinematic color grade, ultra realistic |
| Negative prompt | cartoon, cgi, 3d render, plastic skin, shiny skin, overly muscular, bodybuilder, fake tan, spray tan, dark skin, too dark, fitness model pose, stock photo pose, studio lighting, fake background, rendered background, blurry background bokeh fake, watermark, logo, text, extra fingers, bad hands, deformed, ugly, low quality, anime, illustration, painting, bad anatomy, clone face, unrealistic proportions, Instagram filter look |
| Fixed seed | **42** (never changes) |
| Model | Realistic Vision v6 |

---

## Consistency System

Every generation for an influencer uses:

1. **Fixed seed** stored in the database (never changes)
2. **Fixed base prompt** stored in the database
3. **Scene prompt** you add per generation
4. **Style presets** assigned to the influencer

This ensures Zafina always looks like Zafina across all images.

---

## M4 Mac Tips

- Keep MacBook **plugged in** while generating
- Generation takes **~20–40 seconds** per image
- Use **768×768** for best quality/speed balance (Settings page)
- Close other heavy apps (Chrome tabs etc.) for faster generation
- If ComfyUI crashes, restart with: `python3 main.py --listen 0.0.0.0 --port 8188`

---

## Troubleshooting

### "Cannot connect to ComfyUI"
- Make sure ComfyUI is running (Step 5)
- Check the URL in Settings matches your ComfyUI address
- Default: `http://127.0.0.1:8188`

### "Generation failed" / model not found
- Verify the model file is in `~/ComfyUI/models/checkpoints/`
- Update the model name in Settings to match the exact filename

### Images not saving
- Ensure `public/generated/` folder exists (created automatically)
- Check disk space

### Database issues
```bash
npx prisma db push
npm run db:seed
```

---

## Project Structure

```
/app          → Next.js pages
/components   → Reusable UI
/prisma       → DB schema & seed
/public/generated → Saved images
/lib          → ComfyUI API helpers
```
