import Link from "next/link";
import Image from "next/image";
import { Users, Images, Sparkles, Wifi, WifiOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { checkComfyUIConnection } from "@/lib/comfyui";
import { getSettings } from "@/lib/settings";
import InfluencerCard from "@/components/InfluencerCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const settings = await getSettings();
  const [influencers, influencerCount, imageCount, recentImages, comfyConnected] =
    await Promise.all([
      prisma.influencer.findMany({
        include: { _count: { select: { images: true } } },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.influencer.count(),
      prisma.generatedImage.count(),
      prisma.generatedImage.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { influencer: { select: { name: true } } },
      }),
      checkComfyUIConnection(settings.comfyUiUrl),
    ]);

  const stats = [
    {
      label: "Influencers",
      value: influencerCount,
      icon: Users,
      href: "/influencers",
    },
    {
      label: "Generated Images",
      value: imageCount,
      icon: Images,
      href: "/gallery",
    },
    {
      label: "ComfyUI",
      value: comfyConnected ? "Connected" : "Offline",
      icon: comfyConnected ? Wifi : WifiOff,
      href: "/settings",
    },
  ];

  return (
    <div className="space-y-8 pt-12 lg:pt-0">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient-gold">
          Dashboard
        </h1>
        <p className="text-luxury-muted mt-2">
          Welcome to Ai Influencer Studio — create consistent AI influencers
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href} className="card-luxury p-6 hover:border-luxury-gold/50 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxury-muted text-sm">{label}</p>
                <p className="text-2xl font-bold mt-1 text-white">{value}</p>
              </div>
              <Icon
                className={`text-luxury-gold ${label === "ComfyUI" && !comfyConnected ? "text-red-400" : ""}`}
                size={32}
              />
            </div>
          </Link>
        ))}
      </div>

      {!comfyConnected && (
        <div className="card-luxury p-4 border-amber-600/50 bg-amber-900/20">
          <p className="text-amber-200 text-sm">
            ComfyUI is not running. Start it with{" "}
            <code className="text-luxury-gold">python3 main.py --listen 0.0.0.0 --port 8188</code>{" "}
            in your ComfyUI folder. See SETUP.md for details.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-luxury-gold">Your Influencers</h2>
        <Link href="/influencers/new" className="btn-gold text-sm">
          + New Influencer
        </Link>
      </div>

      {influencers.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <p className="text-luxury-muted mb-4">No influencers yet</p>
          <Link href="/influencers/new" className="btn-gold inline-block">
            Create Your First Influencer
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {influencers.map((inf) => (
            <InfluencerCard
              key={inf.id}
              id={inf.id}
              name={inf.name}
              ethnicity={inf.ethnicity}
              profilePic={inf.profilePic}
              imageCount={inf._count.images}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-luxury-gold">Recent Generations</h2>
        <Link href="/generate" className="btn-outline-gold text-sm flex items-center gap-2">
          <Sparkles size={16} /> Generate
        </Link>
      </div>

      {recentImages.length === 0 ? (
        <div className="card-luxury p-8 text-center text-luxury-muted">
          No images generated yet
        </div>
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {recentImages.map((img) => (
            <div key={img.id} className="card-luxury overflow-hidden aspect-square relative">
              <Image src={img.imageUrl} alt="" fill className="object-cover" />
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1">
                <p className="text-xs text-luxury-gold truncate">{img.influencer.name}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
