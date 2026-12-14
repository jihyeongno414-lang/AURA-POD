import { Check, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { BASE_PRICE, CARE_PRICE, COLOR_VARIANTS, ColorId, formatKrw } from '../types/product';
import { EarbudVisual } from './EarbudVisual';
import { RevealSection } from './RevealSection';

interface PurchaseConfiguratorProps {
  selectedColor: ColorId;
  onSelectColor: (color: ColorId) => void;
  engraving: string;
  onChangeEngraving: (text: string) => void;
  includeCare: boolean;
  onToggleCare: () => void;
  quantity: number;
  onChangeQuantity: (next: number) => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export function PurchaseConfigurator({
  selectedColor,
  onSelectColor,
  engraving,
  onChangeEngraving,
  includeCare,
  onToggleCare,
  quantity,
  onChangeQuantity,
  onAddToCart,
  onBuyNow,
}: PurchaseConfiguratorProps) {
  const activeVariant = COLOR_VARIANTS[selectedColor];
  const baseSubtotal = BASE_PRICE * quantity;
  const careSubtotal = includeCare ? CARE_PRICE * quantity : 0;
  const totalAmount = baseSubtotal + careSubtotal;

  return (
    <section id="purchase" className="border-t border-white/10 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#3B82F6]">
              Configure &amp; Order
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              나만의 AURA Pods Pro 맞춤 구성
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              원하는 컬러와 무료 레이저 각인, 보증 옵션을 선택하면 최종 결제 금액이 실시간으로 계산됩니다.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Sticky Live Case & Engraving Preview */}
            <div className="rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-6">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>실시간 각인 및 컬러 미리보기</span>
                <span className="font-mono text-zinc-200">{activeVariant.nameKo}</span>
              </div>

              <div className="mt-4 aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0C]">
                <EarbudVisual
                  colorId={selectedColor}
                  view="case"
                  engravingText={engraving}
                  className="h-full w-full"
                />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-zinc-400">
                <span>무료 레이저 각인 미리보기</span>
                <span className="font-mono text-zinc-200">
                  {engraving.trim() ? `"${engraving.trim()}"` : '기본 AURA 로고'}
                </span>
              </div>
            </div>

            {/* Right Interactive Configurator & Price Calculator */}
            <div className="space-y-6 rounded-2xl border border-white/10 bg-[#121216] p-6 sm:p-8 lg:col-span-6">
              {/* 1. Color Selection */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">1. 컬러 선택</span>
                  <span className="text-xs text-zinc-400">{activeVariant.nameKo}</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                  {(Object.keys(COLOR_VARIANTS) as ColorId[]).map((cId) => {
                    const variant = COLOR_VARIANTS[cId];
                    const isSelected = selectedColor === cId;
                    return (
                      <button
                        key={cId}
                        type="button"
                        onClick={() => onSelectColor(cId)}
                        className={`flex flex-col items-start gap-2 rounded-xl border p-2.5 sm:p-3.5 text-left transition-all duration-150 ${
                          isSelected
                            ? 'border-white bg-white/[0.08]'
                            : 'border-white/10 bg-[#09090B] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-5 w-5 rounded-full border border-white/30"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] sm:text-xs font-medium text-white">
                          {variant.nameKo}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Free Laser Engraving */}
              <div className="border-t border-white/10 pt-6">
                <div className="flex items-center justify-between">
                  <label htmlFor="engraving-input" className="text-sm font-semibold text-white">
                    2. 무료 레이저 각인 서비스
                  </label>
                  <span className="font-mono text-xs text-[#60A5FA]">무료 (0원)</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  충전 케이스 전면에 영문, 숫자, 한글 최대 14자까지 정밀 각인됩니다.
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    id="engraving-input"
                    type="text"
                    maxLength={14}
                    value={engraving}
                    onChange={(e) => onChangeEngraving(e.target.value)}
                    placeholder="예: AURA 2026 또는 이니셜"
                    className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                  />
                  {engraving && (
                    <button
                      type="button"
                      onClick={() => onChangeEngraving('')}
                      className="rounded-xl border border-white/15 bg-[#09090B] px-3.5 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white"
                    >
                      초기화
                    </button>
                  )}
                </div>
              </div>

              {/* 3. AURA Care+ */}
              <div className="border-t border-white/10 pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">3. 파손 보증 추가</span>
                  <span className="font-mono text-xs tabular-nums text-zinc-300">
                    +{formatKrw(CARE_PRICE)} / 개
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onToggleCare}
                  aria-pressed={includeCare}
                  className={`mt-3 flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-150 ${
                    includeCare
                      ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                      : 'border-white/10 bg-[#09090B] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        includeCare ? 'text-[#60A5FA]' : 'text-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">AURA Care+ (2년 확장 보증)</p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        우발적 파손·침수 리퍼비시 지원(연 2회) 및 배터리 효율 저하 무상 교체
                      </p>
                    </div>
                  </div>

                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      includeCare
                        ? 'border-[#3B82F6] bg-[#3B82F6] text-white'
                        : 'border-white/25 bg-transparent'
                    }`}
                  >
                    {includeCare && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              </div>

              {/* 4. Quantity Stepper */}
              <div className="flex items-center justify-between border-t border-white/10 pt-6">
                <div>
                  <span className="text-sm font-semibold text-white">4. 수량 선택</span>
                  <p className="mt-0.5 text-xs text-zinc-400">최대 10개까지 주문 가능</p>
                </div>

                <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#09090B]">
                  <button
                    type="button"
                    onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    aria-label="수량 1개 줄이기"
                    className="px-3.5 py-2.5 text-zinc-300 transition-colors hover:text-white disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[36px] text-center font-mono text-sm font-semibold tabular-nums text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeQuantity(Math.min(10, quantity + 1))}
                    disabled={quantity >= 10}
                    aria-label="수량 1개 늘리기"
                    className="px-3.5 py-2.5 text-zinc-300 transition-colors hover:text-white disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Real-Time Price Calculation Summary */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#09090B] p-5 text-sm">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>
                    AURA Pods Pro ({activeVariant.nameKo}) × {quantity}
                  </span>
                  <span className="font-mono tabular-nums text-zinc-200">{formatKrw(baseSubtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>레이저 각인 ({engraving.trim() ? engraving.trim() : '미신청'})</span>
                  <span className="font-mono tabular-nums text-zinc-200">0원</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>AURA Care+ 보증</span>
                  <span className="font-mono tabular-nums text-zinc-200">
                    {includeCare ? formatKrw(careSubtotal) : '미선택 (0원)'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>배송비</span>
                  <span className="font-mono text-zinc-200">무료</span>
                </div>

                <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                  <span className="text-sm font-semibold text-white">최종 결제 금액</span>
                  <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-white">
                    {formatKrw(totalAmount)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onAddToCart}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>장바구니 담기</span>
                </button>
                <button
                  type="button"
                  onClick={onBuyNow}
                  className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  바로 구매하기
                </button>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
