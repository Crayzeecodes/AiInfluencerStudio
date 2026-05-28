import { prisma } from "./prisma";

export async function getSettings() {
  let settings = await prisma.appSettings.findUnique({
    where: { id: "default" },
  });

  if (!settings) {
    settings = await prisma.appSettings.create({
      data: { id: "default" },
    });
  }

  return settings;
}
