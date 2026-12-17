import React, { useEffect, useState } from 'react';
import {
  Armchair,
  Bath,
  BedDouble,
  Bike,
  BookOpen,
  Car,
  Hammer,
  Plane,
  Refrigerator,
  Sofa,
  Sparkles,
  Tv,
  UtensilsCrossed,
  Wine,
  Zap,
} from 'lucide-react';
import { getMediaDataUrl } from '../utils/storage';

export const NyatiBullEmblem: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 120 120"
    className={`bull-emblem-animate ${className}`}
    aria-label="Nyati Motors Gold Bull Emblem"
    role="img"
  >
    <defs>
      <linearGradient id="nyatiGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF2B2" />
        <stop offset="40%" stopColor="#FFD700" />
        <stop offset="75%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#8C6D1F" />
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="54" fill="rgba(17,17,17,0.85)" stroke="url(#nyatiGold)" strokeWidth="2.5" />
    <circle cx="60" cy="60" r="47" fill="none" stroke="url(#nyatiGold)" strokeOpacity="0.4" strokeWidth="1" />
    <g transform="translate(60, 58)" fill="none" stroke="url(#nyatiGold)" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M-36,-18 C-42,-30 -32,-40 -20,-38 C-12,-36 -8,-28 -6,-20 L6,-20 C8,-28 12,-36 20,-38 C32,-40 42,-30 36,-18 C30,-8 20,-5 16,-2 L12,20 C10,28 5,32 0,32 C-5,32 -10,28 -12,20 L-16,-2 C-20,-5 -30,-8 -36,-18 Z"
        fill="url(#nyatiGold)"
        fillOpacity="0.18"
        strokeWidth="3.2"
      />
      <path d="M-15,-9 L-6,-4 L0,-8 L6,-4 L15,-9" strokeWidth="2.4" />
      <circle cx="-7.5" cy="1" r="2.2" fill="#FFD700" stroke="none" />
      <circle cx="7.5" cy="1" r="2.2" fill="#FFD700" stroke="none" />
      <path d="M-6,17 C-2,21 2,21 6,17" strokeWidth="2.4" />
      <circle cx="0" cy="24" r="4" strokeWidth="2.2" />
    </g>
  </svg>
);

export const CategoryIcon: React.FC<{ iconName: string; className?: string }> = ({
  iconName,
  className = 'w-4 h-4',
}) => {
  const props = { className, style: { color: 'var(--accent-bright)' } };
  switch (iconName) {
    case 'Zap':
      return <Zap {...props} />;
    case 'Refrigerator':
      return <Refrigerator {...props} />;
    case 'Tv':
      return <Tv {...props} />;
    case 'Armchair':
      return <Armchair {...props} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed {...props} />;
    case 'BedDouble':
      return <BedDouble {...props} />;
    case 'BookOpen':
      return <BookOpen {...props} />;
    case 'Sofa':
      return <Sofa {...props} />;
    case 'Bath':
      return <Bath {...props} />;
    case 'Wine':
      return <Wine {...props} />;
    case 'Hammer':
      return <Hammer {...props} />;
    case 'Bike':
      return <Bike {...props} />;
    case 'Car':
      return <Car {...props} />;
    case 'Plane':
      return <Plane {...props} />;
    default:
      return <Sparkles {...props} />;
  }
};

export const MediaThumbnail: React.FC<{
  photoKey?: string;
  staticImage?: string;
  alt: string;
  iconName?: string;
  className?: string;
  mediaVersion?: number;
}> = ({ photoKey, staticImage, alt, iconName = 'Sparkles', className = 'w-12 h-12 rounded-lg', mediaVersion = 0 }) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!photoKey) {
      setDataUrl(null);
      return;
    }
    if (photoKey.startsWith('data:') || photoKey.startsWith('/')) {
      setDataUrl(photoKey);
      return;
    }
    getMediaDataUrl(photoKey).then((res) => {
      if (active) setDataUrl(res);
    });
    return () => {
      active = false;
    };
  }, [photoKey, mediaVersion]);

  const src = dataUrl || staticImage || null;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`object-cover border border-[var(--border-subtle)] bg-black/50 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center border border-[var(--border-subtle)] bg-gradient-to-br from-[#1b1811] to-[#0a0a0a] shrink-0 ${className}`}
      aria-label={alt}
    >
      <CategoryIcon iconName={iconName} className="w-5 h-5 opacity-85" />
    </div>
  );
};
