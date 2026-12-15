/**
 * Hachi AI & FAQ Engine — Recreated from Garden Eight faq.json & setting.json
 */

export const FAQ_ITEMS = [
  {
    order: 1,
    question: { en: 'About Garden Eight', ja: 'ガーデンエイトについて' },
    answer: {
      en: 'Thank you for asking! Garden Eight is a Tokyo-based digital design studio specializing in website design and development. We assist companies and brands in achieving their digital communication goals by creating visually appealing and interactive web content, combining creativity with technical expertise to ensure engaging and valuable user experiences.\n\nCurious about something specific? Feel free to ask more questions!',
      ja: 'Garden Eightは、東京を拠点とするデジタルデザインスタジオです。企業やブランドがデジタルコミュニケーションを通じてそのビジョンを実現するお手伝いをしています。ウェブデザイン、UI/UXデザイン、インタラクティブなコンテンツ作成、視覚制作を専門としており、デザインと技術の両方を駆使して、魅力的で価値のあるユーザー体験を提供しています。\n\n質問があれば、ぜひ教えてくださいね！'
    }
  },
  {
    order: 2,
    question: { en: 'Tell me about yourself', ja: 'あなたについて説明してください' },
    answer: {
      en: 'Of course! I’m Hachi, an experimental AI assistant designed to help provide information for Garden Eight. As an AI, I might occasionally provide incorrect information, so if you have detailed questions or need more accurate information, please feel free to contact us at {{hello@garden-eight.com}}.\n\nWe look forward to assisting you with your inquiries!',
      ja: 'もちろんです！私はGarden Eightの情報提供をサポートする実験的なAIアシスタント、Hachiです。AIなので間違えることもありますので、詳細な質問やより正確な情報が必要な場合は、{{hello@garden-eight.com}}までお気軽にお問い合わせください。\n\nあなたのご質問にお答えできることを楽しみにしています。'
    }
  },
  {
    order: 3,
    question: { en: 'About Services', ja: 'サービスについて' },
    answer: {
      en: 'Garden Eight offers a wide range of services including web design, web development, branding, and digital marketing. We tailor our solutions to meet your specific needs. Check {{CASES}} or {{ABOUT}} to learn more!',
      ja: '私たちは、ウェブデザイン、ウェブ開発、ブランディング、デジタルマーケティングなど、多岐にわたるサービスを提供しています。{{CASES}}や{{ABOUT}}もぜひご覧ください！'
    }
  },
  {
    order: 4,
    question: { en: 'Tell me about strengths', ja: '強みは何ですか？' },
    answer: {
      en: 'We excel in creating dynamic and interactive web content. Utilizing technologies like WebGL, we provide engaging user experiences that truly connect with your audience. If you would like to learn more, feel free to reach out!',
      ja: 'Garden Eightの強みは、創造性と技術力を組み合わせて、クライアントのビジョンを実現し、魅力的で価値のあるユーザー体験を提供することです。WebGLなどの技術を活用し、ユーザーが楽しめる体験を提供します。'
    }
  },
  {
    order: 5,
    question: { en: 'About Pricing', ja: '料金について' },
    answer: {
      en: 'Project pricing varies based on content and scale. We provide estimates after discussing details. Please contact {{hello@garden-eight.com}} so we can work out the specifics together!',
      ja: 'プロジェクトの料金は、内容や規模に応じて異なります。詳細をお伺いして、見積もりを提供いたしますので、まずは{{hello@garden-eight.com}}へご連絡ください。'
    }
  },
  {
    order: 6,
    question: { en: 'How long does a project take?', ja: '納期はどれくらいかかりますか？' },
    answer: {
      en: 'Project timelines vary by scale and content, usually taking 1-4 months. We will provide a detailed schedule once the project kicks off. Feel free to contact {{hello@garden-eight.com}}!',
      ja: 'プロジェクトの納期は、規模や内容により異なりますが、通常は1~4ヶ月程度を目安としています。まずは{{hello@garden-eight.com}}へご連絡ください。'
    }
  },
  {
    order: 7,
    question: { en: 'Can I request just design or development?', ja: 'デザインや開発だけの依頼も可能ですか？' },
    answer: {
      en: 'We generally do not accept requests solely for design or development, as we ensure quality by providing integrated services from design to development. However, for exceptional inquiries, please contact us at {{hello@garden-eight.com}}.',
      ja: '私たちはデザインから開発まで一貫して品質を保証するため、通常はデザインまたは開発だけの依頼はお受けしていません。ただし、特別なご相談があれば、{{hello@garden-eight.com}}までお気軽にお問い合わせください。'
    }
  },
  {
    order: 8,
    question: { en: 'Web Accessibility', ja: 'ウェブアクセシビリティについて' },
    answer: {
      en: 'We support web accessibility. Depending on your needs, we prioritize interactivity, usability, or both. Feel free to contact {{hello@garden-eight.com}}.',
      ja: 'ウェブアクセシビリティにも対応しています。クライアントのニーズに応じて、ユーザビリティを優先するか、インタラクティブ性を優先するか、またはその両方を重視して対応いたします。'
    }
  },
  {
    order: 9,
    question: { en: 'Job openings', ja: '採用について' },
    answer: {
      en: 'We are excited to welcome enthusiastic individuals to our team. Currently, we are hiring for positions such as designer/developer and director. Contact us at {{join@garden-eight.com}}.',
      ja: 'Garden Eightでは、熱意のある人材をチームに迎え入れることを楽しみにしています。現在、デザイナー/ディベロッパーとディレクターの職種を募集しています。{{join@garden-eight.com}}までご連絡ください。'
    }
  },
  {
    order: 10,
    question: { en: 'Location', ja: '所在地について' },
    answer: {
      en: 'We are located at Kitazawa Takara Bld. 4F, 3-20-18 Kitazawa, Setagaya-ku, Tokyo {{Map}}. Anything else you would like to know? Just ask!',
      ja: 'Garden Eightの所在地は、東京都世田谷区北沢3丁目20-18 北沢宝ビル４F {{Map}} です。'
    }
  },
  {
    order: 11,
    question: { en: 'Latest updates', ja: '最新情報はどこで確認できますか？' },
    answer: {
      en: 'You can find the latest updates on {{X}}, {{Instagram}}, and {{LinkedIn}}. Be sure to follow us!',
      ja: '最新情報は、{{X}}, {{Instagram}}, {{LinkedIn}}でご確認いただけます。'
    }
  }
];

const TOKEN_ROUTES = {
  HOME: { type: 'route', target: 'home', label: 'Home' },
  ABOUT: { type: 'route', target: 'about', label: 'About' },
  CASES: { type: 'route', target: 'cases', label: 'Cases' },
  CONTACT: { type: 'route', target: 'contact', label: 'Contact' },
  'hello@garden-eight.com': { type: 'mail', email: 'hello@garden-eight.com', label: 'hello@garden-eight.com' },
  'join@garden-eight.com': { type: 'mail', email: 'join@garden-eight.com', label: 'join@garden-eight.com' },
  Map: { type: 'external', href: 'https://maps.google.com/?q=3-20-18+Kitazawa+Setagaya-ku+Tokyo', label: 'Map' },
  X: { type: 'external', href: 'https://twitter.com/GardenEight/', label: 'X' },
  Instagram: { type: 'external', href: 'https://www.instagram.com/garden_eight/', label: 'Instagram' },
  LinkedIn: { type: 'external', href: 'https://www.linkedin.com/company/gardeneight/', label: 'LinkedIn' }
};

export function renderRichTokens(container, text, onNavigate, onCopyMail) {
  container.replaceChildren();
  const parts = String(text || '').split(/(\{\{[^}]+\}\})/g);
  parts.forEach((part) => {
    const match = part.match(/^\{\{([^}]+)\}\}$/);
    if (!match) {
      container.appendChild(document.createTextNode(part));
      return;
    }
    const token = match[1];
    const spec = TOKEN_ROUTES[token];
    if (!spec) {
      container.appendChild(document.createTextNode(token));
      return;
    }

    if (spec.type === 'route') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-token-pill';
      btn.textContent = spec.label;
      btn.addEventListener('click', () => onNavigate(spec.target));
      container.appendChild(btn);
    } else if (spec.type === 'mail') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-token-pill';
      btn.textContent = spec.label;
      btn.addEventListener('click', () => onCopyMail(spec.email));
      container.appendChild(btn);
    } else {
      const a = document.createElement('a');
      a.href = spec.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'chat-token-pill';
      a.textContent = spec.label;
      container.appendChild(a);
    }
  });
}

export function answerHachiQuery(query, lang = 'en') {
  const q = String(query || '').toLowerCase();
  if (!q.trim()) return FAQ_ITEMS[0].answer[lang];

  const rules = [
    { keys: ['team', 'member', 'animal', 'lizard', 'rabbit', 'raccoon', 'cat', 'fox', 'goat', 'koala', 'チーム', '動物'],
      en: 'Thank you for asking! Each Garden Eight member has a favorite animal totem: Hiroki Noma (Lizard), Kenta Toshikura (Rabbit), Misato Daikuhara (Raccoon), Mikiko Kikuoka (Cat), Nobuaki Honma (Fox), Natsuko Sakai (Goat), Meguru Muramoto (Koala), and me — Hachi (Dog)! Check {{ABOUT}} to inspect them in 3D.',
      ja: 'チームには各自のお気に入り動物が割り当てられています：野間 寛貴（トカゲ）、利倉 健太（ウサギ）、大工原 実里（アライグマ）、菊岡 未希子（ネコ）、本間 宣光（キツネ）、酒井 菜津子（ヤギ）、村本 芽繰（コアラ）、そしてハチ（イヌ）です。{{ABOUT}}で3Dモデルも見られます！' },
    { keys: ['price', 'pricing', 'cost', 'budget', 'quote', '料金', '費用', '見積'], item: 4 },
    { keys: ['time', 'long', 'timeline', 'schedule', 'month', '納期', '期間'], item: 5 },
    { keys: ['service', 'offer', 'build', 'work', 'サービス'], item: 2 },
    { keys: ['strength', 'webgl', 'good at', '強み'], item: 3 },
    { keys: ['design only', 'dev only', 'development only', 'だけ'], item: 6 },
    { keys: ['accessib', 'a11y', 'アクセシビリティ'], item: 7 },
    { keys: ['job', 'hire', 'hiring', 'career', 'recruit', 'join', '採用', '求人'], item: 8 },
    { keys: ['where', 'address', 'location', 'tokyo', 'map', 'office', '所在', '住所'], item: 9 },
    { keys: ['social', 'update', 'twitter', 'instagram', 'linkedin', '最新'], item: 10 },
    { keys: ['who are you', 'hachi', 'yourself', 'あなた', 'ハチ'], item: 1 },
    { keys: ['garden eight', 'company', 'studio', 'about', 'ガーデンエイト'], item: 0 }
  ];

  for (const r of rules) {
    if (r.keys.some((k) => q.includes(k))) {
      if (typeof r.item === 'number') return FAQ_ITEMS[r.item].answer[lang];
      return r[lang] || r.en;
    }
  }

  // Exact match against FAQ question titles
  const faqMatch = FAQ_ITEMS.find((item) =>
    item.question.en.toLowerCase() === q || item.question.ja.toLowerCase() === q
  );
  if (faqMatch) return faqMatch.answer[lang];

  return lang === 'ja'
    ? 'ご質問ありがとうございます！Garden Eightについて、サービス・制作実績（{{CASES}}）・チーム（{{ABOUT}}）・料金・採用についてお答えできます。詳しくは{{hello@garden-eight.com}}までお気軽にご連絡ください！'
    : 'Thank you for asking! I am Hachi, Garden Eight’s assistant. I can tell you about our services, {{CASES}}, {{ABOUT}} & team animals, timelines, pricing, or careers. For specific project inquiries, reach out to {{hello@garden-eight.com}}!';
}
