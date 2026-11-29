import type { Language } from '../utils/i18n';

export interface HwaduEntry {
  id: string;
  text: string;
  source: string;
}

interface BilingualHwadu {
  id: string;
  ko: { text: string; source: string };
  en: { text: string; source: string };
}

const HWADU_LIST: BilingualHwadu[] = [
  {
    id: 'hwadu-01',
    ko: { text: '천 리 길도 발 아래 한 걸음에서 시작된다.', source: '도덕경 64장' },
    en: { text: 'A journey of a thousand miles begins beneath your feet.', source: 'Tao Te Ching, Ch. 64' },
  },
  {
    id: 'hwadu-02',
    ko: { text: '남을 이기는 자는 힘이 있고, 스스로를 이기는 자는 진정으로 강하다.', source: '도덕경 33장' },
    en: { text: 'He who conquers others is strong; he who conquers himself is mighty.', source: 'Tao Te Ching, Ch. 33' },
  },
  {
    id: 'hwadu-03',
    ko: { text: '맑고 고요함이 천하의 바른 도리가 된다.', source: '도덕경 45장' },
    en: { text: 'Stillness and clarity bring order to all beneath heaven.', source: 'Tao Te Ching, Ch. 45' },
  },
  {
    id: 'hwadu-04',
    ko: { text: '큰 그릇은 더디게 이루어지고, 큰 소리는 귀에 요란하지 않다.', source: '도덕경 41장' },
    en: { text: 'A great vessel takes time to mature; a great tone is seldom loud.', source: 'Tao Te Ching, Ch. 41' },
  },
  {
    id: 'hwadu-05',
    ko: { text: '물이 얕으면 큰 배를 띄우지 못하고, 바람이 두텁지 못하면 큰 날개를 싣지 못한다.', source: '장자 소요유' },
    en: { text: 'Without deep water, no great vessel floats; without thick wind, no great wings soar.', source: 'Zhuangzi' },
  },
  {
    id: 'hwadu-06',
    ko: { text: '거울처럼 비추되 붙잡지 않으면 사물에 상하지 않는다.', source: '장자 응제왕' },
    en: { text: 'Reflect like a still mirror without clinging, and nothing can wound the mind.', source: 'Zhuangzi' },
  },
  {
    id: 'hwadu-07',
    ko: { text: '고요한 가운데 마음을 닦아야 비로소 움직임 속에서도 흔들리지 않는다.', source: '채근담' },
    en: { text: 'Only a mind tempered in stillness stays unshaken amid motion.', source: 'Caigentan' },
  },
  {
    id: 'hwadu-08',
    ko: { text: '빠른 길을 구하지 말고, 하루의 작은 정진을 가벼이 여기지 말라.', source: '채근담' },
    en: { text: 'Seek no shortcuts, and never disdain a single day’s quiet effort.', source: 'Caigentan' },
  },
  {
    id: 'hwadu-09',
    ko: { text: '바람이 불어도 대나무에 소리가 남지 않듯, 지나간 일에 마음을 머물게 하지 말라.', source: '채근담' },
    en: { text: 'As bamboo holds no sound after the wind passes, let the mind release what has passed.', source: 'Caigentan' },
  },
  {
    id: 'hwadu-10',
    ko: { text: '지극한 정성은 쉬지 않는 데서 비롯된다.', source: '중용' },
    en: { text: 'Utmost sincerity is born of ceaseless steadiness.', source: 'Doctrine of the Mean' },
  },
  {
    id: 'hwadu-11',
    ko: { text: '남이 보이지 않는 홀로의 자리에서도 스스로의 도리를 삼가라.', source: '중용' },
    en: { text: 'Guard your conduct even in solitude where no eyes watch.', source: 'Doctrine of the Mean' },
  },
  {
    id: 'hwadu-12',
    ko: { text: '날마다 세 번 스스로의 마음을 돌아보라.', source: '논어 학이' },
    en: { text: 'Examine your own heart three times each day.', source: 'Analects' },
  },
  {
    id: 'hwadu-13',
    ko: { text: '물방울이 끊임없이 떨어지면 마침내 바위를 뚫는다.', source: '한서' },
    en: { text: 'Unceasing drops of water pierce through solid stone in time.', source: 'Book of Han' },
  },
  {
    id: 'hwadu-14',
    ko: { text: '어디에 서 있든 그 자리의 주인이 되면 서 있는 곳마다 참되다.', source: '임제록' },
    en: { text: 'Be the true master wherever you stand, and every place becomes truth.', source: 'Record of Linji' },
  },
  {
    id: 'hwadu-15',
    ko: { text: '마음이 평온하면 험한 길도 평지가 된다.', source: '선어록' },
    en: { text: 'When the mind is level, even a rugged path turns to flat ground.', source: 'Zen Sayings' },
  },
  {
    id: 'hwadu-16',
    ko: { text: '하루를 정성껏 살면 그 하루가 곧 평생의 기틀이 된다.', source: '수행록' },
    en: { text: 'Live one day with wholehearted care, and it becomes the pillar of a lifetime.', source: 'Cultivation Notes' },
  },
  {
    id: 'hwadu-17',
    ko: { text: '칼은 숫돌에서 날이 서고, 도심은 번거로움 속에서 단련된다.', source: '채근담' },
    en: { text: 'A blade is honed on rough stone; the Dao mind is forged amid daily trials.', source: 'Caigentan' },
  },
  {
    id: 'hwadu-18',
    ko: { text: '오늘의 호흡 하나를 온전히 알아차리면 흩어진 기운이 제자리를 찾는다.', source: '조식결' },
    en: { text: 'Observe a single breath completely, and scattered energy returns to center.', source: 'Breathing Treatise' },
  },
  {
    id: 'hwadu-19',
    ko: { text: '더함보다 덜어냄이 깊어질 때 비로소 맑은 기운이 차오른다.', source: '도덕경 48장' },
    en: { text: 'True clarity fills the vessel as excess is pared away day by day.', source: 'Tao Te Ching, Ch. 48' },
  },
  {
    id: 'hwadu-20',
    ko: { text: '흐린 물도 가만히 두면 저절로 맑아진다.', source: '도덕경 15장' },
    en: { text: 'Even muddy water settles into clarity if left undisturbed.', source: 'Tao Te Ching, Ch. 15' },
  },
  {
    id: 'hwadu-21',
    ko: { text: '큰 산도 작은 흙 한 줌을 가리지 않았기에 높아졌다.', source: '사기' },
    en: { text: 'A towering mountain grows tall because it refuses no grain of soil.', source: 'Records of the Grand Historian' },
  },
  {
    id: 'hwadu-22',
    ko: { text: '무너진 날을 탓하지 말고, 다시 앉아 숨을 고르는 지금을 귀히 여기라.', source: '수행록' },
    en: { text: 'Do not blame a missed day; honor the moment you sit and steady your breath again.', source: 'Cultivation Notes' },
  },
  {
    id: 'hwadu-23',
    ko: { text: '고요히 앉아 마음을 거두면 천 가지 시끄러움이 한 점 눈처럼 녹는다.', source: '명심보감' },
    en: { text: 'Gather the mind in quiet sitting, and a thousand distractions melt like snow.', source: 'Mingxin Baojian' },
  },
  {
    id: 'hwadu-24',
    ko: { text: '부드러움이 능히 굳셈을 이기고, 꾸준함이 능히 재주를 넘는다.', source: '도덕경 36장' },
    en: { text: 'Gentleness overcomes rigidity, and steadiness surpasses fleeting talent.', source: 'Tao Te Ching, Ch. 36' },
  },
];

export const getAllHwaduCount = (): number => HWADU_LIST.length;

/**
 * 날짜 문자열(YYYY/MM/DD 등)을 기준으로 하루 동안 고정되는 오늘의 화두 반환
 */
export const getDailyHwadu = (dateStr: string, lang: Language): HwaduEntry => {
  const normalized = (dateStr || '1970/01/01').trim();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }

  const chosen = HWADU_LIST[hash % HWADU_LIST.length];
  const localized = chosen[lang] || chosen.ko;
  return {
    id: chosen.id,
    text: localized.text,
    source: localized.source,
  };
};
