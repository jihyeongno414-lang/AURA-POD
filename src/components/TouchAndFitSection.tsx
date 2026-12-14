import { useState } from 'react';
import { RevealSection } from './RevealSection';

interface EarTipSpec {
  size: 'XS' | 'S' | 'M' | 'L';
  diameter: string;
  fitGuide: string;
  isolationScore: string;
}

const EAR_TIPS: EarTipSpec[] = [
  {
    size: 'XS',
    diameter: '10.5 mm',
    fitGuide: '외이도가 좁은 분이나 장시간 착용 시 가벼운 밀착을 선호하는 분에게 적합합니다.',
    isolationScore: '부드러운 경량 밀폐',
  },
  {
    size: 'S',
    diameter: '11.8 mm',
    fitGuide: '압박감 없이 안정적인 고정을 원하는 사용자에게 균형 잡힌 착용감을 제공합니다.',
    isolationScore: '일상 균형 밀폐',
  },
  {
    size: 'M',
    diameter: '13.0 mm',
    fitGuide: '기본 장착 사이즈로, 대부분의 귀 형태에서 최적의 -48dB 차음 성능을 발휘합니다.',
    isolationScore: '표준 최적 밀폐 (기본 장착)',
  },
  {
    size: 'L',
    diameter: '14.2 mm',
    fitGuide: '외이도가 넓은 분이나 러닝 등 격렬한 움직임에서도 완벽한 차음을 원할 때 권장합니다.',
    isolationScore: '고강도 어쿠스틱 밀폐',
  },
];

export function TouchAndFitSection() {
  const [selectedTip, setSelectedTip] = useState<'XS' | 'S' | 'M' | 'L'>('M');
  const activeTip = EAR_TIPS.find((t) => t.size === selectedTip) ?? EAR_TIPS[2];

  return (
    <section id="controls" className="border-t border-white/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
              Controls &amp; Ergonomics
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              손끝으로 제어하는 정밀한 터치와 인체공학 핏
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              스마트폰을 꺼내지 않고도 스템의 포스 터치 센서로 모든 재생과 소음 제어 기능을 직관적으로 다룰 수 있습니다.
            </p>
          </div>

          {/* 3 Touch Gesture Cards */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* 1 Tap */}
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#09090B]">
                <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none" aria-hidden="true">
                  <circle cx="18" cy="18" r="11" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="18" cy="18" r="5" fill="#F4F4F5" />
                </svg>
              </div>
              <p className="mt-5 font-mono text-xs text-zinc-400">01 · Force Touch</p>
              <h3 className="mt-1 text-lg font-semibold text-white">1회 탭</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                음악 재생 및 일시정지를 즉시 전환합니다. 수신 전화가 울릴 때는 통화 연결 및 종료로 작동합니다.
              </p>
            </div>

            {/* 2 Taps */}
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#09090B]">
                <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none" aria-hidden="true">
                  <circle cx="13" cy="18" r="4.5" fill="#F4F4F5" />
                  <circle cx="24" cy="18" r="4.5" fill="#3B82F6" />
                  <path d="M9 11 L15 11 M20 11 L26 11" stroke="#71717A" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <p className="mt-5 font-mono text-xs text-zinc-400">02 · Quick Skip</p>
              <h3 className="mt-1 text-lg font-semibold text-white">2회 탭</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                재생 중인 플레이리스트의 다음 곡으로 건너뜁니다. 왼쪽 유닛 3회 탭 시 이전 곡으로 돌아갑니다.
              </p>
            </div>

            {/* Long Press */}
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#09090B]">
                <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none" aria-hidden="true">
                  <rect x="14" y="7" width="8" height="22" rx="4" stroke="#71717A" strokeWidth="1.5" />
                  <rect x="15.5" y="13" width="5" height="10" rx="2.5" fill="#3B82F6" />
                </svg>
              </div>
              <p className="mt-5 font-mono text-xs text-zinc-400">03 · Mode Switch</p>
              <h3 className="mt-1 text-lg font-semibold text-white">길게 누르기 (1.5초)</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                액티브 노이즈 캔슬링(ANC) 모드와 자연스러운 주변 소리 듣기 모드를 매끄럽게 교차 전환합니다.
              </p>
            </div>
          </div>

          {/* Ergonomic Fit & 4-Size Ear Tip Selector */}
          <div className="mt-8 grid gap-8 rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h3 className="text-xl font-bold text-white">
                108° 인체공학 앵글 &amp; 4가지 실리콘 이어팁
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                1,200여 명 이상의 한국인 외이도 데이터를 기반으로 설계된 108° 어쿠스틱 노즐 각도와 에어 벤트(압력 배출구)가 커널형 특유의 먹먹한 이압감을 최소화합니다. 의료용 등급의 저자극 리퀴드 실리콘 이어팁 4쌍이 기본 제공됩니다.
              </p>

              {/* Size Selector Buttons */}
              <div className="mt-6">
                <span className="block text-xs font-medium text-zinc-400">
                  이어팁 사이즈별 상세 규격 확인
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {EAR_TIPS.map((tip) => (
                    <button
                      key={tip.size}
                      type="button"
                      onClick={() => setSelectedTip(tip.size)}
                      className={`min-w-[56px] rounded-lg border px-4 py-2 text-sm font-semibold tabular-nums transition-colors duration-150 ${
                        selectedTip === tip.size
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-white/15 bg-[#09090B] text-zinc-300 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {tip.size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Ear Tip Diagram & Readout */}
            <div className="lg:col-span-6">
              <div className="flex flex-col gap-5 rounded-xl border border-white/10 bg-[#09090B] p-6 sm:flex-row sm:items-center">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#121216]">
                  <svg viewBox="0 0 100 100" className="h-22 w-22" fill="none" aria-hidden="true">
                    {/* Scale circle based on selected size */}
                    <ellipse
                      cx="50"
                      cy="50"
                      rx={
                        selectedTip === 'XS' ? 20 : selectedTip === 'S' ? 24 : selectedTip === 'M' ? 28 : 32
                      }
                      ry={
                        selectedTip === 'XS' ? 25 : selectedTip === 'S' ? 29 : selectedTip === 'M' ? 33 : 37
                      }
                      fill="rgba(59,130,246,0.12)"
                      stroke="#3B82F6"
                      strokeWidth="1.6"
                      className="transition-all duration-300"
                    />
                    <ellipse cx="50" cy="50" rx="10" ry="12" fill="#18181B" stroke="#71717A" strokeWidth="1.2" />
                    <text
                      x="50"
                      y="92"
                      textAnchor="middle"
                      fill="#A1A1AA"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {activeTip.diameter}
                    </text>
                  </svg>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-mono font-semibold text-white">SIZE {activeTip.size}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#60A5FA]">{activeTip.diameter}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTip.isolationScore}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    {activeTip.fitGuide}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
