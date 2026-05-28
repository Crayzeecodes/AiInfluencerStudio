interface GenerationProgressProps {
  progress: number;
  message: string;
  isGenerating: boolean;
}

export default function GenerationProgress({
  progress,
  message,
  isGenerating,
}: GenerationProgressProps) {
  if (!isGenerating) return null;

  return (
    <div className="card-luxury p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 bg-luxury-gold rounded-full animate-pulseGold" />
        <p className="text-luxury-gold font-medium">{message}</p>
      </div>
      <div className="w-full bg-luxury-dark rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-luxury-gold to-amber-600 transition-all duration-500 rounded-full"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <p className="text-luxury-muted text-sm text-center">{progress}%</p>
    </div>
  );
}
