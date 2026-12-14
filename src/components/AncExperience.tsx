import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { RevealSection } from './RevealSection';

type EnvironmentId = 'subway' | 'cafe';

const ENVIRONMENTS: Record<
  EnvironmentId,
  {
    label: string;
    ambientDb: number;
    ancDb: number;
    ambientDesc: string;
    ancDesc: string;
    freqNote: string;
  }
> = {
  subway: {
    label: '지하철 출근길',
    ambientDb: 78,
    ancDb: 30,
    ambientDesc: '전동차 주행 마찰음(60–250Hz)과 안내 방송이 그대로 유입되어 볼륨을 높여야 하는 환경입니다.',
    ancDesc: '듀얼 하이브리드 마이크가 저역대 레일 진동음을 실시간 역위상으로 상쇄해 고요한 청음실을 만듭니다.',
    freqNote: '저주파 대역 -48dB 감쇄',
  },
  cafe: {
    label: '도심 카페',
    ambientDb: 68,
    ancDb: 24,
    ambientDesc: '주변 대화 소리, 에스프레소 머신 스팀 소음, 배경 음악이 뒤섞여 집중이 분산되는 환경입니다.',
    ancDesc: '적응형 알고리즘이 불규칙한 중·고역대 생활 소음까지 정밀 억제해 보컬과 악기 디테일만 남깁니다.',
    freqNote: '중·고역대 생활 소음 억제',
  },
};

export function AncExperience() {
  const [env, setEnv] = useState<EnvironmentId>('subway');
  const [ancLevel, setAncLevel] = useState<number>(100);
  const [audioPlaying, setAudioPlaying] = useState<boolean>(false);
  const [phase, setPhase] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);

  const isAncActive = ancLevel >= 50;
  const currentEnv = ENVIRONMENTS[env];
  const reductionRatio = ancLevel / 100;
  const currentDb = Math.round(
    currentEnv.ambientDb - (currentEnv.ambientDb - currentEnv.ancDb) * reductionRatio
  );
  const attenuationDb = currentEnv.ambientDb - currentDb;

  // Animate soundwave phase smoothly using compositor-friendly SVG path updates
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setPhase((p) => (p + dt * (isAncActive ? 2.1 : 5.4)) % (Math.PI * 20));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAncActive]);

  // Web Audio synthesized ambient rumble preview
  useEffect(() => {
    if (!audioPlaying) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        gainNodeRef.current = null;
        filterNodeRef.current = null;
      }
      return;
    }

    let noiseSource: AudioBufferSourceNode | null = null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      // Create soft brown-like ambient noise buffer
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.5;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      noiseSource = noise;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = env === 'subway' ? 420 : 1200;

      const gain = ctx.createGain();
      gain.gain.value = 0.22 * (1 - reductionRatio * 0.88);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      filterNodeRef.current = filter;
      gainNodeRef.current = gain;
    } catch {
      setAudioPlaying(false);
    }

    return () => {
      if (noiseSource) {
        try {
          noiseSource.stop();
        } catch {
          // ignore if already stopped
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        gainNodeRef.current = null;
        filterNodeRef.current = null;
      }
    };
  }, [audioPlaying, env]);

  // Update live Web Audio filter & gain when slider or toggle moves
  useEffect(() => {
    if (gainNodeRef.current && filterNodeRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      const targetGain = Math.max(0.015, 0.22 * (1 - reductionRatio * 0.9));
      const baseCutoff = env === 'subway' ? 440 : 1200;
      const targetCutoff = baseCutoff - (baseCutoff - 130) * reductionRatio;
      gainNodeRef.current.gain.setTargetAtTime(targetGain, now, 0.08);
      filterNodeRef.current.frequency.setTargetAtTime(targetCutoff, now, 0.08);
    }
  }, [reductionRatio, env]);

  // Generate SVG path for soundwave
  const buildWavePath = (amplitudeScale: number, freqMultiplier: number, phaseOffset: number, yCenter: number) => {
    const width = 760;
    const points: string[] = [];
    const amp = (48 * (1 - reductionRatio * 0.86) + 3.5) * amplitudeScale;

    for (let x = 0; x <= width; x += 8) {
      const normX = x / width;
      const envelope = Math.sin(normX * Math.PI);
      const chaos =
        (1 - reductionRatio * 0.85) *
        (Math.sin(normX * 26 * freqMultiplier + phase * 1.4 + phaseOffset) * 0.45 +
          Math.cos(normX * 42 + phase * 2.1) * 0.25);
      const primary = Math.sin(normX * 10 * freqMultiplier + phase + phaseOffset) * 0.85;
      const y = yCenter + (primary + chaos) * amp * envelope;
      points.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  return (
    <section id="anc-experience" className="border-t border-white/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
                Adaptive Hybrid ANC
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                초당 48,000회 연산으로 지우는 일상 소음
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                모드를 직접 전환하거나 감쇄 슬라이더를 조절해 주변 소음 환경과 ANC 활성화 상태의 음파 진폭 변화를 확인해 보세요.
              </p>
            </div>

            {/* Environment Selector */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#121216] p-1 self-start">
              {(['subway', 'cafe'] as EnvironmentId[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEnv(item)}
                  className={`rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                    env === item
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {ENVIRONMENTS[item].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-white/10 bg-[#111115] p-5 sm:p-8">
            {/* Top Interactive Controls Bar */}
            <div className="flex flex-col gap-6 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
              {/* Before / After Mode Toggle */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAncLevel(0)}
                  className={`rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                    ancLevel < 50
                      ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                  }`}
                >
                  주변 소음 모드 ({ENVIRONMENTS[env].label})
                </button>
                <button
                  type="button"
                  onClick={() => setAncLevel(100)}
                  className={`rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                    ancLevel >= 50
                      ? 'border-[#3B82F6]/60 bg-[#3B82F6]/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                  }`}
                >
                  ANC 활성화 모드 (-48dB)
                </button>
              </div>

              {/* Optional Audio Simulation Toggle */}
              <button
                type="button"
                onClick={() => setAudioPlaying((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium whitespace-nowrap self-start md:self-auto transition-colors duration-150 ${
                  audioPlaying
                    ? 'border-[#3B82F6] bg-[#3B82F6] text-white'
                    : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                }`}
              >
                {audioPlaying ? (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    <span>사운드 시뮬레이션 정지</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>사운드 시뮬레이션 듣기</span>
                  </>
                )}
              </button>
            </div>

            {/* Soundwave SVG Canvas + Live Metrics */}
            <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#09090B] p-4 sm:p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                    <span>실시간 음압 파형 시뮬레이션</span>
                    <span className="font-mono tabular-nums text-zinc-300">
                      {isAncActive ? currentEnv.freqNote : '외부 소음 원음 유입 중'}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 760 180"
                    className="h-40 w-full sm:h-48"
                    aria-hidden="true"
                  >
                    {/* Subtle reference grid lines */}
                    <line x1="0" y1="45" x2="760" y2="45" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                    <line x1="0" y1="90" x2="760" y2="90" stroke="rgba(255,255,255,0.1)" />
                    <line x1="0" y1="135" x2="760" y2="135" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />

                    {/* Secondary harmonic wave */}
                    <path
                      d={buildWavePath(0.65, 1.35, 1.8, 90)}
                      fill="none"
                      stroke={isAncActive ? 'rgba(59,130,246,0.35)' : 'rgba(245,158,11,0.32)'}
                      strokeWidth="1.5"
                    />
                    {/* Tertiary harmonic wave */}
                    <path
                      d={buildWavePath(0.45, 0.85, 3.4, 90)}
                      fill="none"
                      stroke={isAncActive ? 'rgba(147,197,253,0.28)' : 'rgba(251,191,36,0.22)'}
                      strokeWidth="1.2"
                    />
                    {/* Primary acoustic wave */}
                    <path
                      d={buildWavePath(1, 1, 0, 90)}
                      fill="none"
                      stroke={isAncActive ? '#3B82F6' : '#F59E0B'}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Interactive ANC Attenuation Slider */}
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <label htmlFor="anc-slider" className="font-medium text-zinc-300">
                        노이즈 캔슬링 강도 조절
                      </label>
                      <span className="font-mono tabular-nums text-zinc-200">{ancLevel}%</span>
                    </div>
                    <input
                      id="anc-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={ancLevel}
                      onChange={(e) => setAncLevel(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-[#3B82F6]"
                    />
                    <div className="mt-1.5 flex justify-between text-[11px] text-zinc-500">
                      <span>주변 소음 그대로 (0%)</span>
                      <span>완전 정숙 모드 (100%)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Readout & Status Copy */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-4">
                <div className="rounded-xl border border-white/10 bg-[#09090B] p-5">
                  <p className="text-xs font-medium text-zinc-400">체감 잔여 소음 레벨</p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-mono text-4xl font-bold tracking-tight tabular-nums text-white">
                      {currentDb}
                      <span className="ml-1 text-lg font-medium text-zinc-400">dB</span>
                    </span>
                    <span
                      className={`text-xs font-mono font-medium tabular-nums ${
                        attenuationDb >= 20 ? 'text-[#60A5FA]' : 'text-amber-400'
                      }`}
                    >
                      {attenuationDb > 0 ? `-${attenuationDb}dB 감쇄됨` : '감쇄 꺼짐'}
                    </span>
                  </div>

                  {/* Decibel Meter Bar */}
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isAncActive ? 'bg-[#3B82F6]' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, (currentDb / 90) * 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white">
                    {isAncActive
                      ? `ANC 활성화 상태 — ${currentEnv.label} 소음 차단`
                      : `주변 소음 모드 — ${currentEnv.label} 원음 유입`}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {isAncActive ? currentEnv.ancDesc : currentEnv.ambientDesc}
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
