import Link from "next/link";
import Image from "next/image";
import { User } from "lucide-react";

interface InfluencerCardProps {
  id: string;
  name: string;
  ethnicity?: string | null;
  profilePic?: string | null;
  imageCount?: number;
}

export default function InfluencerCard({
  id,
  name,
  ethnicity,
  profilePic,
  imageCount = 0,
}: InfluencerCardProps) {
  return (
    <Link href={`/influencers/${id}`} className="card-luxury p-4 hover:border-luxury-gold/50 transition-all group">
      <div className="aspect-square relative rounded-lg overflow-hidden bg-luxury-dark mb-4">
        {profilePic ? (
          <Image
            src={profilePic}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User size={48} className="text-luxury-muted" />
          </div>
        )}
      </div>
      <h3 className="font-display text-xl text-luxury-gold">{name}</h3>
      {ethnicity && (
        <p className="text-luxury-muted text-sm mt-1 truncate">{ethnicity}</p>
      )}
      <p className="text-xs text-luxury-muted mt-2">{imageCount} images</p>
    </Link>
  );
}
