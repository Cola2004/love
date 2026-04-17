export type AppScreen = 'home' | 'peek' | 'game' | 'success' | 'cake';

export type RewardKind = 'trinket' | 'boost' | 'grand';

export interface RewardDefinition {
  id: string;
  kind: RewardKind;
  title: string;
  shortLabel: string;
  icon: string;
  accent: string;
  frontNote: string;
  description: string;
  longText?: string;
}

export const INTRO_TITLE = 'Carrie’s Little Birthday Universe';
export const INTRO_SUBTITLE = '慢慢往前走，后面的亮光会自己跟上来。';

export const TOTAL_STEPS = 25;
export const DISPLAY_TOTAL_STEPS = 520;
export const FIRST_BOOST_STEP = 14;
export const LOVE_BOOST_STEP = 20;

export const PRAISE_VARIATIONS = [
  '你一出现，很多很普通的时刻都会一下子特别起来~',
  '你是一个很值得被爱的宝宝，你每天都要开开心心！',
  '老婆你是天下最可爱的宝宝啦～最喜欢你了。',
] as const;

export const REWARD_LIBRARY = {
  candy: {
    id: 'candy',
    kind: 'trinket',
    title: '歌帝梵巧克力盲盒',
    shortLabel: '歌帝梵',
    icon: '🍫',
    accent: 'linear-gradient(135deg, #ffe1eb 0%, #fff8fb 100%)',
    frontNote: '据说这是巧克力里的劳斯莱斯，希望宝宝会喜欢呀～',
    description: '查了资料都说它很厉害，想让你也尝尝看。',
  },
  milkTea: {
    id: 'milk-tea',
    kind: 'trinket',
    title: '西瓜啵啵',
    shortLabel: '啵啵',
    icon: '🧋',
    accent: 'linear-gradient(135deg, #ffe8d7 0%, #fff7f0 100%)',
    frontNote: '你喜欢的那一杯，我也替今晚记住了。',
    description: '希望这杯杯西瓜啵啵让你今天元气满满！',
  },
  praiseA: {
    id: 'praise-a',
    kind: 'trinket',
    title: '一句夸夸',
    shortLabel: '夸夸',
    icon: '👍',
    accent: 'linear-gradient(135deg, #fff0cf 0%, #fffaf1 100%)',
    frontNote: '夸夸不是生日限定，是我本来就很想说给你听的。',
    description: PRAISE_VARIATIONS[0],
  },
  praiseB: {
    id: 'praise-b',
    kind: 'trinket',
    title: '一句夸夸',
    shortLabel: '夸夸',
    icon: '👍',
    accent: 'linear-gradient(135deg, #fff1d7 0%, #fffaf4 100%)',
    frontNote: '补你一句偏心的夸奖，今天也照样作数。',
    description: PRAISE_VARIATIONS[1],
  },
  praiseC: {
    id: 'praise-c',
    kind: 'trinket',
    title: '一句夸夸',
    shortLabel: '夸夸',
    icon: '👍',
    accent: 'linear-gradient(135deg, #fff2dc 0%, #fffaf6 100%)',
    frontNote: '偷偷塞一张夸夸卡，留给你慢慢看。',
    description: PRAISE_VARIATIONS[2],
  },
  letter: {
    id: 'love-letter',
    kind: 'trinket',
    title: '一封信',
    shortLabel: '信',
    icon: '💌',
    accent: 'linear-gradient(135deg, #ffe6f0 0%, #fff9fc 100%)',
    frontNote: '这封小信想留给你慢慢拆开看。',
    description: '点一下像素信封，就能打开手写信。',
    longText:
      'Carrie，写这封小信的时候，我一直在想，要怎么把喜欢你的感觉写得像你一样可爱一点、轻一点。后来发现，其实不用写得很夸张，只要把我平时会记住的那些小事慢慢写下来就够了。比如我会记得你喜欢什么口味，记得你开心时说话会快一点，记得你累的时候想安静一下，也记得你笑起来的时候，周围的空气都会跟着变松。你对我来说，就是这样一点点住进日常里的。这个网页也是一样，我不是想把生日做得特别闹腾，而是想给你一条可以慢慢走的小路，让你一边往前跳，一边把糖、小信、夸夸，还有我想留给你的那一点点心意都收起来。等你走到蛋糕前，再把那只飞天小龙挂件轻轻交给你。生日快乐呀，Carrie。希望你新一岁还是亮亮的、松松的、开开心心的，想喝西瓜啵啵的时候就喝，想偷懒的时候就偷懒，想被哄的时候也能立刻被抱住。以后很多普通的日子里，我也想继续陪你慢慢过，把喜欢你这件事做得轻一点，但久一点。',
  },
  companion: {
    id: 'companion-card',
    kind: 'trinket',
    title: '小狗陪伴卡',
    shortLabel: '陪伴卡',
    icon: '🐶',
    accent: 'linear-gradient(135deg, #eaf1ff 0%, #fffdf4 100%)',
    frontNote: '这一张小狗陪伴卡，只负责在你回头的时候接住你。',
    description: '陪你吃饭、散步、发呆，也陪你把那些乱糟糟的小情绪慢慢放下来。',
  },
  plush: {
    id: 'plush-doll',
    kind: 'grand',
    title: '飞天小龙挂件',
    shortLabel: '小龙',
    icon: '🐉',
    accent: 'linear-gradient(135deg, #e7f6f0 0%, #fffaf4 100%)',
    frontNote: '快到终点前把它轻轻交给你，最后一格就只留给蛋糕和烛光。',
    description: '软乎乎的飞天小龙挂件，适合挂在身边，也适合被你喜欢。',
  },
  boost: {
    id: 'boost-card',
    kind: 'boost',
    title: '加速卡',
    shortLabel: '加速卡',
    icon: '⚡️',
    accent: 'linear-gradient(135deg, #e9f4ff 0%, #fff8fe 100%)',
    frontNote: '这一程会突然提速，让我们大踏步走向终点！',
    description: '触发后会带你直接飞进下一段地图，落地以后继续往前冲！',
  },
  loveBoost: {
    id: 'love-boost',
    kind: 'boost',
    title: '老公加速卡',
    shortLabel: '爱加速',
    icon: '💗🚀',
    accent: 'linear-gradient(135deg, #ffe4f1 0%, #fff9fe 100%)',
    frontNote: '这一程会踩着小火箭飞过去，夜空也会在前面慢慢亮起来。',
    description: '让老公带着你快速冲向终点吧~',
  },
} as const satisfies Record<string, RewardDefinition>;

export const END_REWARD_SET: RewardDefinition[] = [
  REWARD_LIBRARY.candy,
  REWARD_LIBRARY.praiseA,
  REWARD_LIBRARY.milkTea,
  REWARD_LIBRARY.praiseB,
  REWARD_LIBRARY.letter,
  REWARD_LIBRARY.praiseC,
  REWARD_LIBRARY.companion,
  REWARD_LIBRARY.plush,
];

export const MESSAGE_POOL = {
  normal: ['慢一点也没关系，先把这格落稳。', '看准这一格，轻轻跳过去。', '稳住呀，下一格就在前面。'],
  reward: ['好耶，又收下一份小惊喜。', '前面果然藏着彩蛋。', '这一份已经放进礼盒旁边啦。'],
  fail: ['别怕宝宝，老公把你扶起来，我们再试一次！', '差一点点，调整一下再来。', '慢一点也没关系，我们再试一次。'],
  finalStretch: ['前面已经能看见烛光啦。', '最后几格了，慢慢走过去。', '再往前一点，就快到蛋糕前了。'],
  cake: ['到终点啦，去把那一点烛光点亮吧。', '这一路走完啦，接下来轮到蛋糕出场。'],
  boost: ['加速已经准备好了，接下来会直接飞进新的风景里。'],
  loveBoost: ['这一程会踩着火箭往前冲，前面的夜空已经亮起来啦。'],
} as const;

export type MessageTone = keyof typeof MESSAGE_POOL;

export const PEEK_COPY =
  '前面有彩蛋，也有奖励。慢慢往前跳，它们会一份份收进礼物清单里~';

export const FINAL_BLESSING =
  'Carrie，生日快乐!今晚这一点点亮光、一路收下来的小惊喜，还有蛋糕前这盏小小的烛光，都想慢慢留给你。';
