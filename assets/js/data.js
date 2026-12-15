/**
 * Garden Eight Recreation — Projects, Team, Awards, Archives & Bilingual Copy
 */

export const I18N = {
  en: {
    heroLead1: 'We are a digital design studio',
    heroLead2: 'based in Tokyo',
    intro1: 'We approach every projects with',
    intro2: 'wonder fueled by a boundless',
    intro3: 'spirit of inquisitiveness.',
    viewCases: 'View Cases',
    footerGoal: 'Our goal has always been to make a great website in a playful, yet humble way. We are driven by a willing mind and a sincere attitude to make cool things.',
    aboutUs: 'ABOUT US',
    aboutLead: 'Garden Eight is a Tokyo-based digital design studio focusing on website design and development, assisting companies and brands with their digital communication.',
    aboutMission: 'We strive to create visually appealing websites that combine user experience and usability. Specializing in dynamic and interactive web content, we use technologies like WebGL to provide engaging experiences for users.',
    aiIntro: 'I’m Hachi, an experimental AI assistant for Garden Eight. Ask about our services, team animals, pricing, or recruitment!',
    langSwitch: 'JA'
  },
  ja: {
    heroLead1: '東京を拠点とする',
    heroLead2: 'デジタルデザインスタジオ',
    intro1: '私たちはすべてのプロジェクトに',
    intro2: '尽きることのない好奇心と',
    intro3: '遊び心をもって向き合います。',
    viewCases: 'View Cases',
    footerGoal: '私たちの目標は、遊び心と謙虚さをもって素晴らしいウェブサイトをつくることです。クールなものを生み出す誠実な姿勢を大切にしています。',
    aboutUs: 'ABOUT US',
    aboutLead: 'Garden Eightは東京を拠点とするデジタルデザインスタジオです。企業やブランドがデジタルコミュニケーションを通じてそのビジョンを実現するお手伝いをしています。',
    aboutMission: 'ユーザー体験とユーザビリティを融合させた視覚的に魅力的なウェブサイト作りを心がけ、WebGLなどの技術を活用して動的でインタラクティブな体験を提供します。',
    aiIntro: 'Garden Eightの情報提供をサポートする実験的なAIアシスタント、Hachiです。サービスやチーム、料金、採用について何でも聞いてください！',
    langSwitch: 'EN'
  }
};

export const PROJECTS = [
  {
    slug: 'photoyoshi',
    title: 'Takamitsu Motoyoshi',
    titles: [['Takamitsu'], ['Motoyoshi']],
    year: '2024',
    category: ['Web Design', 'Development'],
    palette: ['#1e1f1f', '#dc5648', '#dbd6d0'],
    description: 'Web portfolio for photographer Takamitsu Motoyoshi, blending editorial rhythm with kinetic WebGL transitions.',
    pickup: true
  },
  {
    slug: 'phil-studio',
    title: 'Phil Studio',
    titles: [['Phil', 'Studio']],
    year: '2024',
    category: ['Web Design', 'Development'],
    palette: ['#3c3c3c', '#dbd6d0', '#945739'],
    description: 'The website for Phil Studio — spatial minimalism paired with tactile micro-interactions.',
    pickup: true
  },
  {
    slug: 'anai-wood',
    title: 'Anai Wood',
    titles: [['Anai', 'Wood']],
    year: '2023',
    category: ['Web Design', 'Development'],
    palette: ['#6e4e37', '#dbd6d0', '#1e1f1f'],
    description: 'The website for Anai Wood — celebrating Japanese timber craftsmanship through organic motion.',
    pickup: true
  },
  {
    slug: 'aircord',
    title: 'aircord',
    titles: [['aircord']],
    year: '2023',
    category: ['Web Design', 'Development'],
    palette: ['#141414', '#dc5648', '#8a9ba8'],
    description: 'Interactive showcase for creative engineering collective aircord, fueled by boundless inquisitiveness.',
    pickup: false
  },
  {
    slug: 'plantica',
    title: 'plantica',
    titles: [['plantica']],
    year: '2022',
    category: ['Web Design', 'Development'],
    palette: ['#2e4a3d', '#e4955c', '#dbd6d0'],
    description: 'Botanical art studio plantica translated into living WebGL textures and fluid typography.',
    pickup: false
  },
  {
    slug: 'roaster',
    title: 'Roaster',
    titles: [['Roaster']],
    year: '2022',
    category: ['Web Design', 'Development'],
    palette: ['#563322', '#e0835b', '#dbd6d0'],
    description: 'Editorial digital flagship for Roaster creative team.',
    pickup: false
  },
  {
    slug: '601',
    title: '601 Inc',
    titles: [['601', 'Inc']],
    year: '2022',
    category: ['Web Design', 'Development'],
    palette: ['#1e1f1f', '#6d6f70', '#dbd6d0'],
    description: '601 Inc is a creative agency and visual production studio based in Tokyo producing video, events, CG, and websites.',
    pickup: false
  },
  {
    slug: 'the-shift',
    title: 'The Shift',
    titles: [['The', 'Shift']],
    year: '2021',
    category: ['Web Design', 'Development'],
    palette: ['#2b2d42', '#dc5648', '#edf2f4'],
    description: 'Dynamic WebGL storytelling and modular typography for The Shift.',
    pickup: false
  },
  {
    slug: 'shapefarm',
    title: 'Shapefarm',
    titles: [['Shapefarm']],
    year: '2021',
    category: ['Web Design', 'Development'],
    palette: ['#1c1d1d', '#e4955c', '#dbd6d0'],
    description: 'Interactive 3D showcase for Tokyo game development studio Shapefarm.',
    pickup: false
  },
  {
    slug: 'opera',
    title: 'OPERA',
    titles: [['OPERA']],
    year: '2020',
    category: ['Web Design', 'Development'],
    palette: ['#dc5648', '#1e1f1f', '#f4ede4'],
    description: 'Interactive brand campaign website for OPERA.',
    pickup: false
  }
];

export const TEAM = [
  { name: 'Hiroki Noma', nameJa: '野間 寛貴', post: 'Founder / Managing Director', animal: 'lizard', link: 'https://twitter.com/HirokiNOMA' },
  { name: 'Kenta Toshikura', nameJa: '利倉 健太', post: 'Founder / Head of Design & Development', animal: 'rabbit', link: 'https://twitter.com/silkhat_7' },
  { name: 'Misato Daikuhara', nameJa: '大工原 実里', post: 'Founder / Art Director', animal: 'raccoon', link: 'https://twitter.com/misatodaiq' },
  { name: 'Mikiko Kikuoka', nameJa: '菊岡 未希子', post: 'Designer / Developer', animal: 'cat', link: 'https://twitter.com/mikikokikuoka' },
  { name: 'Nobuaki Honma', nameJa: '本間 宣光', post: 'Designer / Developer', animal: 'fox', link: 'https://twitter.com/NobuakiHonma' },
  { name: 'Natsuko Sakai', nameJa: '酒井 菜津子', post: 'Project Manager', animal: 'goat', link: 'https://twitter.com/natsukosakai' },
  { name: 'Meguru Muramoto', nameJa: '村本 芽繰', post: 'Designer / Developer', animal: 'koala', link: '#' },
  { name: 'Hachi', nameJa: 'ハチ', post: 'AI Assistant', animal: 'hachi', link: '#ai' }
];

export const AWARDS = [
  { title: 'Awwwards', detail: 'Site of the Day × 6, Developer Award × 6' },
  { title: 'The FWA', detail: 'FWA of the Day × 5' },
  { title: 'CSS Design Awards', detail: 'Website of the Day × 8, Special Kudos × 4' },
  { title: 'Communication Arts', detail: 'Webpicks × 7' },
  { title: 'Siteinspire', detail: 'Selected × 1, Showcase × 6' }
];

export const ARCHIVES = [
  { title: 'Seiste', category: 'Website', palette: ['#1e1f1f', '#dbd6d0'] },
  { title: 'Life Draft', category: 'Website', palette: ['#2f4858', '#e4955c'] },
  { title: 'PATIO', category: 'Lab', palette: ['#dc5648', '#dbd6d0'] },
  { title: 'Crystal Totems', category: 'WebGL Study', palette: ['#3c3c3c', '#dc5648'] },
  { title: 'Nuts Particle', category: 'Three.js', palette: ['#945739', '#dbd6d0'] },
  { title: 'Kinetic Serif', category: 'Typography', palette: ['#141414', '#e0835b'] },
  { title: 'Glass Bevel UI', category: 'Shader', palette: ['#6d6f70', '#dbd6d0'] },
  { title: 'Hachi Conversational', category: 'AI UX', palette: ['#1e1f1f', '#dc5648'] }
];
