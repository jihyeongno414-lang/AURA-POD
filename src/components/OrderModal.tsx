import { FormEvent, useEffect, useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { BASE_PRICE, CARE_PRICE, COLOR_VARIANTS, ColorId, formatKrw } from '../types/product';

export interface CartItem {
  id: string;
  colorId: ColorId;
  engraving: string;
  includeCare: boolean;
  quantity: number;
}

interface OrderModalProps {
  isOpen: boolean;
  mode: 'cart' | 'checkout';
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onSwitchToCheckout: () => void;
}

export function OrderModal({
  isOpen,
  mode,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSwitchToCheckout,
}: OrderModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const grandTotal = items.reduce((sum, item) => {
    const unitPrice = BASE_PRICE + (item.includeCare ? CARE_PRICE : 0);
    return sum + unitPrice * item.quantity;
  }, 0);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg('수령인 성함을 입력해 주세요.');
      return;
    }
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('연락 가능한 휴대폰 번호를 정확히 입력해 주세요.');
      return;
    }
    if (address.trim().length < 5) {
      setErrorMsg('배송 받으실 주소를 입력해 주세요.');
      return;
    }
    setErrorMsg('');
    const orderNumber = `AR-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedOrderId(orderNumber);
    onClearCart();
  };

  const handleClose = () => {
    setConfirmedOrderId(null);
    setErrorMsg('');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#121216] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 id="order-modal-title" className="text-lg font-bold text-white sm:text-xl">
              {confirmedOrderId
                ? '주문이 정상적으로 접수되었습니다'
                : mode === 'cart'
                  ? '장바구니 주문 요약'
                  : '바로 구매하기 · 주문서 확인'}
            </h2>
            {!confirmedOrderId && (
              <p className="mt-1 text-xs text-zinc-400">
                전국 무료 배송 · 평일 14시 이전 결제 시 당일 출고 (각인 포함 시 +1영업일)
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="창 닫기"
            className="rounded-lg border border-white/10 p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedOrderId ? (
          <div className="mt-6 space-y-6">
            <div className="flex items-start gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-xs text-emerald-300">주문번호 {confirmedOrderId}</p>
                <p className="mt-1 text-sm font-medium text-white">
                  {customerName}님의 AURA Pods Pro 주문이 완료되었습니다.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                  학생 과제용 가상 주문 시연 화면이며, 입력하신 정보는 서버로 전송되거나 저장되지 않습니다.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              쇼핑 계속하기
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-zinc-400">현재 장바구니에 담긴 상품이 없습니다.</p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-5 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
            >
              옵션 선택으로 돌아가기
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Itemized List */}
            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#09090B]">
              {items.map((item) => {
                const variant = COLOR_VARIANTS[item.colorId];
                const unitPrice = BASE_PRICE + (item.includeCare ? CARE_PRICE : 0);
                return (
                  <div key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-full border border-white/30"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        />
                        <p className="text-sm font-semibold text-white">
                          AURA Pods Pro · {variant.nameKo}
                        </p>
                      </div>
                      <p className="text-xs text-zinc-400">
                        각인: {item.engraving.trim() ? `"${item.engraving.trim()}" (무료)` : '미신청'} ·{' '}
                        {item.includeCare ? 'AURA Care+ 포함 (+29,000원)' : '기본 1년 보증'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#121216]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label="수량 감소"
                          className="p-2 text-zinc-300 hover:text-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 font-mono text-xs tabular-nums text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          disabled={item.quantity >= 10}
                          aria-label="수량 증가"
                          className="p-2 text-zinc-300 hover:text-white disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold tabular-nums text-white">
                        {formatKrw(unitPrice * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label="상품 삭제"
                        className="p-1.5 text-zinc-500 transition-colors hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total Summary */}
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#09090B] p-4 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>배송비</span>
                <span className="font-mono text-zinc-200">무료</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
                <span>최종 결제 예정 금액</span>
                <span className="font-mono tabular-nums text-[#60A5FA]">{formatKrw(grandTotal)}</span>
              </div>
            </div>

            {mode === 'cart' ? (
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10"
                >
                  계속 둘러보기
                </button>
                <button
                  type="button"
                  onClick={onSwitchToCheckout}
                  className="flex-1 rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  주문서 작성 및 결제하기
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="order-name" className="block text-xs font-medium text-zinc-400">
                      수령인 성함
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="예: 홍길동 (데모)"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="order-phone" className="block text-xs font-medium text-zinc-400">
                      휴대폰 번호 (시연용)
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="예: 010-0000-0000"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="order-address" className="block text-xs font-medium text-zinc-400">
                    배송지 주소 (시연용 · 저장 안 됨)
                  </label>
                  <input
                    id="order-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="예: 가상 테스트 주소 (서버 전송 없음)"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-amber-400">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#3B82F6] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
                >
                  {formatKrw(grandTotal)} 결제 완료하기
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
