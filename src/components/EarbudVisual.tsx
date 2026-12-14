import { useState } from 'react';
import { Headphones } from 'lucide-react';
import { COLOR_VARIANTS, ColorId } from '../types/product';

interface EarbudVisualProps {
  colorId: ColorId;
  view?: 'hero' | 'earbuds' | 'case';
  engravingText?: string;
  className?: string;
}

const STUDIO_PHOTOS: Record<ColorId, { set: string; earbuds: string; case: string }> = {
  midnight: {
    set: `${import.meta.env.BASE_URL}src/assets/images/studio_midnight_set_1796023091145.jpg`,
    earbuds: `${import.meta.env.BASE_URL}src/assets/images/studio_earbuds_macro_1796023093487.jpg`,
    case: `${import.meta.env.BASE_URL}src/assets/images/studio_case_closed_1796023093607.jpg`,
  },
  ceramic: {
    set: `${import.meta.env.BASE_URL}src/assets/images/studio_ceramic_set_1796023091049.jpg`,
    earbuds: `${import.meta.env.BASE_URL}src/assets/images/studio_ceramic_set_1796023091049.jpg`,
    case: `${import.meta.env.BASE_URL}src/assets/images/studio_ceramic_set_1796023091049.jpg`,
  },
  titanium: {
    set: `${import.meta.env.BASE_URL}src/assets/images/studio_titanium_set_1796023092458.jpg`,
    earbuds: `${import.meta.env.BASE_URL}src/assets/images/studio_titanium_set_1796023092458.jpg`,
    case: `${import.meta.env.BASE_URL}src/assets/images/studio_titanium_set_1796023092458.jpg`,
  },
};

export function EarbudVisual({
  colorId,
  view = 'hero',
  engravingText = '',
  className = '',
}: EarbudVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const variant = COLOR_VARIANTS[colorId];
  const displayEngraving = engravingText.trim();

  const src =
    view === 'earbuds'
      ? STUDIO_PHOTOS[colorId].earbuds
      : view === 'case'
        ? STUDIO_PHOTOS[colorId].case
        : STUDIO_PHOTOS[colorId].set;

  // Frame crop positioning when focusing on earbuds or case inside ceramic/titanium set photos
  const getFramingClass = () => {
    if (view === 'earbuds') {
      if (colorId === 'ceramic') return 'scale-[1.65] origin-[88%_42%]';
      if (colorId === 'titanium') return 'scale-[1.75] origin-[84%_78%]';
      return 'scale-100';
    }
    if (view === 'case') {
      if (colorId === 'ceramic') return 'scale-[1.28] origin-[24%_64%]';
      if (colorId === 'titanium') return 'scale-[1.25] origin-[28%_58%]';
      return 'scale-100';
    }
    return 'scale-100';
  };

  const showDirectCaseEngraving = view === 'case' && colorId === 'midnight';
  const isFallback = failedSrc === src;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-[#0A0A0C] select-none ${className}`}
    >
      {isFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#16161B] to-[#0A0A0C] p-6 text-center">
          <Headphones className="h-10 w-10 text-zinc-500" aria-hidden="true" />
          <p className="text-sm font-semibold text-zinc-200">
            AURA Pods Pro · {variant.nameKo}
          </p>
        </div>
      ) : (
        <img
          src={src}
          alt={`AURA Pods Pro ${variant.nameKo} 스튜디오 제품 사진`}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className={`h-full w-full object-cover transition-all duration-500 ${getFramingClass()}`}
        />
      )}

      {/* Subtle vignette blending edges cleanly into #0A0A0C studio container */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_48px_rgba(10,10,12,0.8)]"
      />

      {/* AI-Generated Image Disclosure Caption */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-zinc-400">
        <span>AI로 만든 이미지 · {variant.nameKo}</span>
      </div>

      {/* Live Laser Engraving Overlay directly on the smooth front face of the Midnight Black closed case */}
      {showDirectCaseEngraving && (
        <div className="pointer-events-none absolute inset-x-0 top-[63%] flex justify-center">
          <span
            className="font-sans text-sm sm:text-base font-semibold tracking-[0.22em] text-zinc-200/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] transition-all duration-200"
            style={{
              letterSpacing: displayEngraving ? '0.14em' : '0.32em',
            }}
          >
            {displayEngraving || 'AURA'}
          </span>
        </div>
      )}

      {/* Subtle Etched Engraving Strip for Ceramic / Titanium previews when custom engraving is typed */}
      {view === 'case' && colorId !== 'midnight' && displayEngraving && (
        <div className="pointer-events-none absolute inset-x-4 bottom-9 flex items-center justify-between rounded-xl border border-white/15 bg-[#0A0A0C]/85 px-4 py-2.5">
          <span className="text-[11px] text-zinc-400">레이저 각인 적용 시안</span>
          <span className="font-sans text-sm font-semibold tracking-[0.14em] text-white">
            {displayEngraving}
          </span>
        </div>
      )}
    </div>
  );
}
