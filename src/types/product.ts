export type ColorId = 'midnight' | 'ceramic' | 'titanium';

export interface ColorVariant {
  id: ColorId;
  nameKo: string;
  nameEn: string;
  finishDesc: string;
  swatchHex: string;
  swatchRingHex: string;
  bodyGradientStart: string;
  bodyGradientMid: string;
  bodyGradientEnd: string;
  stemGradientStart: string;
  stemGradientEnd: string;
  caseOuterStart: string;
  caseOuterEnd: string;
  caseInnerStart: string;
  caseInnerEnd: string;
  tipFill: string;
  tipInner: string;
  highlightStroke: string;
  engravingColor: string;
  ledColor: string;
}

export const BASE_PRICE = 249000;
export const CARE_PRICE = 29000;

export const COLOR_VARIANTS: Record<ColorId, ColorVariant> = {
  midnight: {
    id: 'midnight',
    nameKo: '미드나잇 블랙',
    nameEn: 'Midnight Black',
    finishDesc: '무광 아노다이징 알루미늄과 깊은 옵시디언 블랙의 정제된 마감',
    swatchHex: '#18181B',
    swatchRingHex: '#3F3F46',
    bodyGradientStart: '#2E2E36',
    bodyGradientMid: '#18181C',
    bodyGradientEnd: '#0B0B0E',
    stemGradientStart: '#3F3F48',
    stemGradientEnd: '#141418',
    caseOuterStart: '#232329',
    caseOuterEnd: '#0E0E12',
    caseInnerStart: '#141418',
    caseInnerEnd: '#09090B',
    tipFill: '#242429',
    tipInner: '#0F0F12',
    highlightStroke: 'rgba(255,255,255,0.22)',
    engravingColor: 'rgba(228,228,231,0.75)',
    ledColor: '#3B82F6',
  },
  ceramic: {
    id: 'ceramic',
    nameKo: '세라믹 화이트',
    nameEn: 'Ceramic White',
    finishDesc: '고밀도 포슬린 글로스와 브러시드 실버 링이 어우러진 건축적 톤',
    swatchHex: '#F4F4F5',
    swatchRingHex: '#D4D4D8',
    bodyGradientStart: '#FFFFFF',
    bodyGradientMid: '#E8E8EC',
    bodyGradientEnd: '#C4C4CC',
    stemGradientStart: '#F8FAFC',
    stemGradientEnd: '#CBD5E1',
    caseOuterStart: '#F5F5F7',
    caseOuterEnd: '#D4D4DA',
    caseInnerStart: '#E2E2E8',
    caseInnerEnd: '#C8C8D0',
    tipFill: '#E5E7EB',
    tipInner: '#9CA3AF',
    highlightStroke: 'rgba(255,255,255,0.85)',
    engravingColor: 'rgba(39,39,42,0.72)',
    ledColor: '#2563EB',
  },
  titanium: {
    id: 'titanium',
    nameKo: '티타늄 실버',
    nameEn: 'Titanium Silver',
    finishDesc: '비드 블라스트 티타늄 텍스처와 메탈릭 새틴이 강조된 인더스트리얼 실버',
    swatchHex: '#9CA3AF',
    swatchRingHex: '#6B7280',
    bodyGradientStart: '#D4D4D8',
    bodyGradientMid: '#94979E',
    bodyGradientEnd: '#52525B',
    stemGradientStart: '#E4E4E7',
    stemGradientEnd: '#71717A',
    caseOuterStart: '#A1A1AA',
    caseOuterEnd: '#52525B',
    caseInnerStart: '#71717A',
    caseInnerEnd: '#3F3F46',
    tipFill: '#71717A',
    tipInner: '#27272A',
    highlightStroke: 'rgba(255,255,255,0.48)',
    engravingColor: 'rgba(24,24,27,0.78)',
    ledColor: '#60A5FA',
  },
};

export interface ComparisonRow {
  label: string;
  base: string;
  pro: string;
  highlight?: boolean;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    label: '노이즈 캔슬링 등급',
    base: '표준 ANC (최대 -32dB)',
    pro: '적응형 하이브리드 ANC (최대 -48dB)',
    highlight: true,
  },
  {
    label: '공간 음향 지원',
    base: '미지원 (고해상도 스테레오)',
    pro: '동적 헤드 트래킹 360° 공간 음향',
    highlight: true,
  },
  {
    label: '배터리 시간',
    base: '최대 24시간 (단독 6시간)',
    pro: '최대 36시간 (단독 9시간)',
    highlight: true,
  },
  {
    label: '무선 충전 지원 여부',
    base: 'USB-C 유선 충전 전용',
    pro: 'Qi 무선 충전 + 마그네틱 + USB-C',
    highlight: true,
  },
  {
    label: '음향 드라이버 & 코덱',
    base: '10mm 다이나믹 · AAC / SBC',
    pro: '11mm 티타늄 코팅 · LDAC / LHDC 5.0',
  },
  {
    label: '방수 · 방진 등급',
    base: 'IPX4 생활 방수',
    pro: 'IP55 방수 · 방진',
  },
  {
    label: '가격',
    base: '169,000원',
    pro: '249,000원',
    highlight: true,
  },
];

export interface SpecAccordionItem {
  id: string;
  title: string;
  summary: string;
  rows: { key: string; value: string }[];
}

export const SPEC_ACCORDIONS: SpecAccordionItem[] = [
  {
    id: 'audio',
    title: '오디오 아키텍처 및 드라이버',
    summary: '11mm 커스텀 티타늄 진동판 · 10Hz–40kHz Hi-Res 대역폭',
    rows: [
      { key: '드라이버 유닛', value: '11mm 듀얼 마그넷 티타늄 코팅 다이나믹 드라이버' },
      { key: '주파수 응답 대역', value: '10Hz – 40,000Hz (Hi-Res Audio Wireless 인증)' },
      { key: '지원 오디오 코덱', value: 'LDAC, LHDC 5.0, AAC, SBC' },
      { key: '노이즈 캔슬링', value: '유닛당 3개 고감도 MEMS 마이크 · 최대 -48dB 하이브리드 ANC' },
    ],
  },
  {
    id: 'battery',
    title: '배터리 및 충전 성능',
    summary: '최대 36시간 재생 · 10분 급속 충전으로 3시간 사용',
    rows: [
      { key: '이어버드 단독 재생', value: '최대 9시간 (ANC OFF) / 최대 7시간 (ANC ON)' },
      { key: '충전 케이스 포함', value: '최대 36시간 (ANC OFF) / 최대 28시간 (ANC ON)' },
      { key: '급속 충전', value: 'USB-C 10분 충전 시 최대 3시간 재생' },
      { key: '충전 규격', value: 'USB-C 유선 및 Qi 인증 무선 충전 (5W)' },
    ],
  },
  {
    id: 'connectivity',
    title: '연결성 및 스마트 센서',
    summary: 'Bluetooth 5.4 · 듀얼 기기 멀티포인트 · 자동 착용 감지',
    rows: [
      { key: '무선 규격', value: 'Bluetooth 5.4 (초저지연 48ms 게이밍 모드 지원)' },
      { key: '멀티포인트', value: '최대 2대 기기 동시 연결 및 오디오 소스 자동 전환' },
      { key: '내장 센서', value: '광학식 인이어 착용 감지 센서, 6축 IMU 헤드 트래킹 센서, 포스 터치 센서' },
      { key: '통화 품질', value: 'AI 빔포밍 마이크 + 골전도 음성 픽업 센서 (VPU)' },
    ],
  },
  {
    id: 'dimensions',
    title: '크기, 무게 및 내구성',
    summary: '유닛당 4.5g · IP55 방수방진',
    rows: [
      { key: '이어버드 크기 / 무게', value: '29.4 × 20.8 × 22.1 mm / 유닛당 4.5g' },
      { key: '충전 케이스 크기 / 무게', value: '58.0 × 47.5 × 24.2 mm / 42.0g (유닛 제외)' },
      { key: '방수 · 방진 등급', value: 'IP55 (이어버드 본품 기준, 생활 먼지 및 땀·빗물 보호)' },
      { key: '작동 온도', value: '0°C ~ 40°C' },
    ],
  },
];

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  colorBought: string;
  date: string;
  rating: number;
  title: string;
  body: string;
}

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: '김도현',
    role: '사운드 엔지니어 · 서울',
    colorBought: '미드나잇 블랙',
    date: '2026.10.28',
    rating: 5,
    title: '지하철 저역대 소음을 완벽하게 정돈하는 정숙함',
    body: '매일 2호선으로 출퇴근하며 기존 이어폰의 저음 마스킹에 피로감이 컸습니다. AURA Pods Pro로 바꾼 뒤 100Hz 이하 열차 마찰음이 체감상 90% 가까이 사라졌고, 볼륨을 45%까지만 올려도 보컬과 현악기 분리도가 또렷하게 유지됩니다.',
  },
  {
    id: 'rev-2',
    author: '이서연',
    role: '프로덕트 디자이너 · 판교',
    colorBought: '세라믹 화이트',
    date: '2026.11.02',
    rating: 5,
    title: '4.5g의 가벼움과 노트북·스마트폰 멀티포인트 전환',
    body: '화상 회의가 잦아 장시간 착용 시 귀 압박이 가장 큰 고민이었습니다. S 사이즈 이어팁으로 맞추니 3시간 연속 미팅에도 이압감이 거의 없고, 맥북과 스마트폰 간 통화 전환이 끊김 없이 즉시 이루어져 업무 흐름이 끊기지 않습니다.',
  },
  {
    id: 'rev-3',
    author: '박준호',
    role: '마라토너 & IT 개발자 · 분당',
    colorBought: '티타늄 실버',
    date: '2026.11.09',
    rating: 5,
    title: '러닝 중에도 흔들리지 않는 고정력과 풍절음 억제',
    body: '비 오는 날 야외 인터벌 러닝에서 IP55 등급 덕분에 안심하고 사용했고, 바람이 강한 한강변에서도 통화 시 상대방이 바람 소리를 거의 느끼지 못했습니다. 무료 각인까지 깔끔하게 마감되어 만족도가 높습니다.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '멀티포인트 연결은 어떻게 작동하며 몇 대까지 지원되나요?',
    answer:
      'AURA Pods Pro는 블루투스 5.4 기반 듀얼 멀티포인트를 기본 지원하여 노트북과 스마트폰 등 최대 2대의 기기에 동시에 연결할 수 있습니다. 노트북으로 음악이나 영상을 감상하던 중 스마트폰으로 전화가 오면 별도의 블루투스 재설정 없이 즉시 통화 오디오로 자동 전환됩니다.',
  },
  {
    id: 'faq-2',
    question: '무상 A/S 보증 기간과 AURA Care+의 차이점은 무엇인가요?',
    answer:
      '모든 AURA Pods Pro 제품에는 구매일로부터 1년간 제조사 결함에 대한 무상 하드웨어 보증이 기본 제공됩니다. AURA Care+(29,000원)를 함께 선택하시면 보증 기간이 2년으로 연장되며, 사용자 과실에 의한 파손·침수 시 자기부담금 25,000원으로 연 2회 리퍼비시 교체 및 배터리 성능 저하(80% 미만) 무상 교체 혜택을 받으실 수 있습니다.',
  },
  {
    id: 'faq-3',
    question: '무료 레이저 각인 선택 시 배송 기간과 반품/교환 정책은 어떻게 되나요?',
    answer:
      '평일 오후 2시 이전 주문 시 당일 출고되며(각인 미선택 기준 1~2영업일 도착), 무료 레이저 각인 서비스 선택 시 정밀 가공 공정으로 인해 출고까지 1영업일이 추가됩니다. 단순 변심에 의한 교환 및 환불은 미개봉 상태에 한해 수령 후 14일 이내 무상 반품이 가능하나, 개인 맞춤 각인 제품은 초기 불량을 제외한 단순 변심 반품이 제한됩니다.',
  },
  {
    id: 'faq-4',
    question: 'IP55 방수·방진 등급은 어느 정도 환경까지 보호되나요?',
    answer:
      '이어버드 본품은 IP55 등급을 획득하여 미세먼지 유입을 차단하고, 운동 중 땀이나 가벼운 빗방울 등 생활 수분에 안전하게 견딥니다. 다만 충전 케이스는 방수 설계가 아니므로 물기가 닿지 않도록 주의해 주시고, 수영장·사우나 등 고온 다습하거나 수압이 가해지는 환경에서의 사용은 권장하지 않습니다.',
  },
];

export function formatKrw(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
