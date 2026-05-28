import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const stylePresets = [
  {
    name: "Fashion Editorial",
    promptTemplate:
      "high fashion editorial, vogue style, dramatic lighting, designer outfit, runway aesthetic, magazine cover quality",
    category: "fashion",
  },
  {
    name: "Casual Lifestyle",
    promptTemplate:
      "casual lifestyle photography, natural candid moment, relaxed pose, everyday elegance, soft natural lighting",
    category: "lifestyle",
  },
  {
    name: "Fitness",
    promptTemplate:
      "fitness photography, athletic wear, toned physique, gym or outdoor workout, dynamic pose, energetic mood",
    category: "fitness",
  },
  {
    name: "Ethnic Traditional",
    promptTemplate:
      "traditional ethnic wear, cultural elegance, intricate jewelry, rich fabrics, heritage fashion, ornate details",
    category: "ethnic",
  },
  {
    name: "Luxury Aspirational",
    promptTemplate:
      "luxury lifestyle, aspirational wealth, designer brands, premium setting, sophisticated elegance, high-end aesthetic",
    category: "luxury",
  },
  {
    name: "Beauty Closeup",
    promptTemplate:
      "beauty closeup portrait, flawless skin, perfect makeup, soft beauty lighting, detailed facial features, glamour shot",
    category: "beauty",
  },
];

const ZAFINA_BASE_PROMPT =
  "RAW photo, zafina, 25 year old south asian woman, light warm olive skin, natural skin texture with pores, sharp jawline, high cheekbones, large almond hazel eyes, thick arched eyebrows, long black straight hair, full lips nude gloss, real woman, candid natural pose, not a model pose, photorealistic, shot on iPhone 15 Pro, natural lighting, f1.8 aperture, shallow depth of field, cinematic color grade, ultra realistic";

const ZAFINA_NEGATIVE_PROMPT =
  "cartoon, cgi, 3d render, plastic skin, shiny skin, overly muscular, bodybuilder, fake tan, spray tan, dark skin, too dark, fitness model pose, stock photo pose, studio lighting, fake background, rendered background, blurry background bokeh fake, watermark, logo, text, extra fingers, bad hands, deformed, ugly, low quality, anime, illustration, painting, bad anatomy, clone face, unrealistic proportions, Instagram filter look";

const scenePresets = [
  {
    name: "Golden Hour Rooftop",
    prompt:
      "zafina on a rooftop at golden hour, candid moment glancing at the city skyline, friend took the photo on iPhone, relaxed natural smile, wind in hair, not posing, warm sunset light, real rooftop setting",
  },
  {
    name: "Desert Luxury Shoot",
    prompt:
      "zafina walking through sand dunes, candid phone snapshot, natural laugh mid-step, flowing outfit caught by breeze, golden afternoon sun, authentic travel moment, not a professional photoshoot",
  },
  {
    name: "Modern Cafe",
    prompt:
      "zafina in a cozy cafe, candid photo across the table, mid-sip of coffee, soft natural window light, everyday casual outfit, caught off guard smiling, iPhone photo, real cafe background, unposed",
  },
  {
    name: "Beach Sunset",
    prompt:
      "zafina at the beach during sunset, candid side profile walking along shoreline, phone camera snapshot, relaxed summer outfit, natural golden glow, waves in background, authentic vacation moment not modeling",
  },
  {
    name: "Indoor Luxury Apartment",
    prompt:
      "zafina at home in a modern apartment, candid lounging on sofa, phone photo by friend, soft natural window light, cozy casual clothes, reading or scrolling phone, real lived-in space, unposed everyday moment",
  },
  {
    name: "Street Fashion",
    prompt:
      "zafina walking down a city street, friend snapped a candid photo from behind, natural streetwear, everyday urban moment, iPhone street photography, not editorial, mid-stride authentic city life",
  },
  {
    name: "Traditional Ethnic Wear",
    prompt:
      "zafina in traditional ethnic outfit at a family gathering, candid phone photo, adjusting dupatta naturally, warm indoor lighting, genuine smile, cultural setting feels real, not staged fashion shoot",
  },
  {
    name: "Gym Fitness",
    prompt:
      "zafina at a real gym, casual gym outfit, natural candid moment, leaning on equipment, real gym environment with natural window light, not posing aggressively, relaxed confident expression, mirror selfie style, authentic gym photo",
  },
];

async function main() {
  console.log("Seeding database...");

  await prisma.appSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  for (const preset of stylePresets) {
    await prisma.stylePreset.upsert({
      where: { name: preset.name },
      update: { promptTemplate: preset.promptTemplate, category: preset.category },
      create: preset,
    });
  }

  for (const scene of scenePresets) {
    await prisma.scenePreset.upsert({
      where: { name: scene.name },
      update: { prompt: scene.prompt },
      create: scene,
    });
  }

  const fashionPreset = await prisma.stylePreset.findUnique({
    where: { name: "Fashion Editorial" },
  });
  const luxuryPreset = await prisma.stylePreset.findUnique({
    where: { name: "Luxury Aspirational" },
  });
  const ethnicPreset = await prisma.stylePreset.findUnique({
    where: { name: "Ethnic Traditional" },
  });

  const styleIds = [fashionPreset, luxuryPreset, ethnicPreset]
    .filter(Boolean)
    .map((p) => p!.id);

  const zafinaData = {
    name: "Zafina",
    age: 25,
    ethnicity: "South Asian",
    skinTone: "Light warm olive",
    hairStyle: "Long black straight hair",
    hairColor: "Black",
    eyeColor: "Large almond hazel",
    bodyType: "Natural, slender",
    bio: "Authentic everyday moments — candid iPhone-style photos with natural lighting and real poses.",
    basePrompt: ZAFINA_BASE_PROMPT,
    negativePrompt: ZAFINA_NEGATIVE_PROMPT,
    seed: 42,
    modelName: "realisticVisionV60B1_v51HyperVAE.safetensors",
    stylePresetIds: JSON.stringify(styleIds),
  };

  await prisma.influencer.upsert({
    where: { id: "zafina-default" },
    update: zafinaData,
    create: {
      id: "zafina-default",
      ...zafinaData,
    },
  });

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
