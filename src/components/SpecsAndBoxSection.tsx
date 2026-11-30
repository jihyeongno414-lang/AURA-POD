import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SPEC_ACCORDIONS } from '../types/product';
import { RevealSection } from './RevealSection';

export function SpecsAndBoxSection() {
  const [openSpecId, setOpenSpecId] = useState<string>('audio');

  const toggleSpec = (id: string) => {
    setOpenSpecId((prev) => (prev === id ? '' : id));
  };

  return (
    <section id="specs" className="border-t border-white/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
              In the Box &amp; Technical Specs
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              패키지 구성품 및 상세 제원
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              개봉과 동시에 최상의 청음 환경을 구축할 수 있는 기본 구성품과 세부 하드웨어 아키텍처를 확인하세요.
            </p>
          </div>

          {/* In The Box 4-item Grid */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Earbuds */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-28 items-center justify-center rounded-xl border border-white/5 bg-[#09090B]">
                <svg viewBox="0 0 120 80" className="h-20 w-28" fill="none" aria-hidden="true">
                  <rect x="34" y="34" width="10" height="32" rx="5" fill="#D4D4D8" />
                  <circle cx="38" cy="28" r="13" fill="#27272A" stroke="#71717A" strokeWidth="1.5" />
                  <rect x="76" y="34" width="10" height="32" rx="5" fill="#D4D4D8" />
                  <circle cx="82" cy="28" r="13" fill="#27272A" stroke="#71717A" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="mt-5">
                <p className="font-mono text-xs text-zinc-500">01</p>
                <h3 className="mt-1 text-base font-semibold text-white">이어버드 본품 (L / R)</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  AURA Pods Pro 좌우 유닛 (M 사이즈 팁 기본 장착)
                </p>
              </div>
            </div>

            {/* 2. Charging Case */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-28 items-center justify-center rounded-xl border border-white/5 bg-[#09090B]">
                <svg viewBox="0 0 120 80" className="h-20 w-28" fill="none" aria-hidden="true">
                  <rect x="32" y="14" width="56" height="52" rx="16" fill="#18181B" stroke="#71717A" strokeWidth="1.5" />
                  <line x1="32" y1="32" x2="88" y2="32" stroke="#52525B" strokeWidth="1.2" />
                  <circle cx="60" cy="43" r="2.2" fill="#3B82F6" />
                </svg>
              </div>
              <div className="mt-5">
                <p className="font-mono text-xs text-zinc-500">02</p>
                <h3 className="mt-1 text-base font-semibold text-white">무선 충전 케이스</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Qi 무선 충전 및 USB-C 급속 충전을 지원하는 마그네틱 케이스
                </p>
              </div>
            </div>

            {/* 3. USB-C Cable */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-28 items-center justify-center rounded-xl border border-white/5 bg-[#09090B]">
                <svg viewBox="0 0 120 80" className="h-20 w-28" fill="none" aria-hidden="true">
                  <path
                    d="M28 52 C28 24, 92 24, 92 52"
                    stroke="#71717A"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <rect x="23" y="50" width="10" height="14" rx="2" fill="#D4D4D8" />
                  <rect x="87" y="50" width="10" height="14" rx="2" fill="#D4D4D8" />
                </svg>
              </div>
              <div className="mt-5">
                <p className="font-mono text-xs text-zinc-500">03</p>
                <h3 className="mt-1 text-base font-semibold text-white">USB-C 충전 케이블</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  내구성을 높인 직조 브레이드 타입 USB-C to C 케이블 (1.0m)
                </p>
              </div>
            </div>

            {/* 4. 4 Ear Tips */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121216] p-6">
              <div className="flex h-28 items-center justify-center rounded-xl border border-white/5 bg-[#09090B]">
                <svg viewBox="0 0 120 80" className="h-20 w-28" fill="none" aria-hidden="true">
                  <ellipse cx="26" cy="42" rx="6" ry="8" stroke="#A1A1AA" strokeWidth="1.5" />
                  <ellipse cx="47" cy="42" rx="8" ry="10" stroke="#A1A1AA" strokeWidth="1.5" />
                  <ellipse cx="70" cy="42" rx="10" ry="12" stroke="#3B82F6" strokeWidth="1.8" />
                  <ellipse cx="96" cy="42" rx="12" ry="14" stroke="#A1A1AA" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="mt-5">
                <p className="font-mono text-xs text-zinc-500">04</p>
                <h3 className="mt-1 text-base font-semibold text-white">실리콘 이어팁 4쌍</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  저자극 리퀴드 실리콘 소재 (XS / S / M / L 각 1쌍)
                </p>
              </div>
            </div>
          </div>

          {/* Hardware Specs Accordion */}
          <div className="mt-10 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#121216]">
            {SPEC_ACCORDIONS.map((item) => {
              const isOpen = openSpecId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleSpec(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6]"
                  >
                    <div>
                      <h3 className="text-base font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-xs text-zinc-400">{item.summary}</p>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/5 bg-[#0C0C0F] px-6 py-5">
                      <dl className="grid gap-4 sm:grid-cols-2">
                        {item.rows.map((row) => (
                          <div key={row.key} className="space-y-1">
                            <dt className="text-xs font-medium text-zinc-500">{row.key}</dt>
                            <dd className="text-sm font-medium tabular-nums text-zinc-200">{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
