import Link from "next/link";
import { prisma } from "@/lib/prisma";
import InfluencerCard from "@/components/InfluencerCard";

export const dynamic = "force-dynamic";

export default async function InfluencersPage() {
  const influencers = await prisma.influencer.findMany({
    include: { _count: { select: { images: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8 pt-12 lg:pt-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient-gold">
            My Influencers
          </h1>
          <p className="text-luxury-muted mt-2">
            Manage your AI influencer profiles
          </p>
        </div>
        <Link href="/influencers/new" className="btn-gold">
          + Create Influencer
        </Link>
      </div>

      {influencers.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <p className="text-luxury-muted mb-4">No influencers created yet</p>
          <Link href="/influencers/new" className="btn-gold">
            Create Your First Influencer
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
    </div>
  );
}
