import catalogBooks from './catalogBooks.json';

export const SAMPLE_CATEGORIES = [
  {
    id: 1,
    slug: 'tamil-literature',
    name: 'Tamil Literature & Classics',
    name_ta: 'தமிழ் இலக்கியம்',
    description: 'Accessible editions of Sangam stories, Thirukkural, and modern Tamil prose for young minds.',
    accent: '#C8102E',
  },
  {
    id: 2,
    slug: 'science-wonder',
    name: 'Science & Discovery',
    name_ta: 'அறிவியல் உலகம்',
    description: 'Hands-on experiments, space exploration, and everyday physics explained clearly.',
    accent: '#0F7C8C',
  },
  {
    id: 3,
    slug: 'stories-fiction',
    name: 'Stories & Fiction',
    name_ta: 'கதைகள் & நாவல்கள்',
    description: 'Short stories, adventures, and relatable coming-of-age tales in Tamil and English.',
    accent: '#FFB000',
  },
  {
    id: 4,
    slug: 'history-biographies',
    name: 'History & Biographies',
    name_ta: 'வரலாறு & வாழ்க்கை',
    description: 'Inspiring lives of scientists, freedom fighters, thinkers, and social reformers.',
    accent: '#8F0A20',
  },
  {
    id: 5,
    slug: 'arts-puzzles',
    name: 'Arts, Puzzles & GK',
    name_ta: 'கலை & பொது அறிவு',
    description: 'Sketching guides, logic puzzles, riddles, and general knowledge workbooks.',
    accent: '#0F7C8C',
  },
];

export const SAMPLE_BOOKS = catalogBooks;

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    type: 'photo',
    image: '/images/bookfair.jpeg',
    caption: 'Year 1 Memories — Readers gathering at Koyambedu',
    tag: '2027 Highlight',
  },
  {
    id: 'slide-2',
    type: 'illustration',
    variant: 'reading',
    caption: '100+ curated Tamil & English titles for classes 5 to 8',
    tag: 'Book Discovery',
  },
  {
    id: 'slide-3',
    type: 'illustration',
    variant: 'arts-sports',
    caption: 'Thirukkural, General Knowledge, Arts & Sports',
    tag: 'Student Engagement',
  },
];

export const SAMPLE_SETTINGS = {
  fair_title: 'DYFI Book Fair 2027',
  fair_dates: '1 January 2027 • New Year',
  venue_text: 'Near Koyambedu Sivan Temple, at the gate between the Perumal and Sivan temples, Chennai',
  whatsapp_number: '919551901911',
  map_url: 'https://maps.app.goo.gl/6YBPviRpgr2RbSrf6',
};


export const SAMPLE_COUPLETS = [
  {
    id: 1,
    kural_number: 391,
    tamil_couplet: 'கற்க கசடறக் கற்பவை கற்றபின்\nநிற்க அதற்குத் தக.',
    plain_meaning_ta: 'பிழையின்றித் தெளிவாகக் கற்று, கற்ற நல்ல கருத்துகளின்படி வாழ்வதே உண்மையான கல்வி.',
    plain_meaning_en: 'Learn thoroughly without confusion, and let your daily actions reflect what you have learned.',
    review_status: 'draft_for_review',
    is_published: true,
  },
  {
    id: 2,
    kural_number: 400,
    tamil_couplet: 'கேடில் விழுச்செல்வம் கல்வி ஒருவற்கு\nமாடல்ல மற்றை யவை.',
    plain_meaning_ta: 'ஒருவருக்கு அழியாத சிறந்த செல்வம் கல்வி மட்டுமே; மற்ற பொருள்கள் நிலைத்த செல்வம் அல்ல.',
    plain_meaning_en: 'Learning is the one lasting wealth a person carries; material possessions are secondary.',
    review_status: 'draft_for_review',
    is_published: true,
  },
  {
    id: 3,
    kural_number: 423,
    tamil_couplet: 'எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள்\nமெய்ப்பொருள் காண்ப தறிவு.',
    plain_meaning_ta: 'எந்தக் கருத்தை யார் சொன்னாலும், அதன் உண்மையை ஆராய்ந்து புரிந்துகொள்வதே அறிவு.',
    plain_meaning_en: 'True wisdom is examining any claim carefully to find what is actually true, no matter who said it.',
    review_status: 'draft_for_review',
    is_published: true,
  },
  {
    id: 4,
    kural_number: 619,
    tamil_couplet: 'தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்\nமெய்வருத்தக் கூலி தரும்.',
    plain_meaning_ta: 'விதியால் நடக்காது என்று தோன்றினாலும், உண்மையான உழைப்புக்குரிய பலன் நிச்சயம் கிடைக்கும்.',
    plain_meaning_en: 'Even when circumstances seem difficult, steady and honest effort always brings its reward.',
    review_status: 'draft_for_review',
    is_published: true,
  },
];

export const SAMPLE_QUIZ_QUESTIONS = [
  {
    id: 1,
    topic: 'science',
    question: 'Which gas do plants absorb from the air to make food during photosynthesis?',
    options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
    correct_index: 1,
    explanation: 'Plants use carbon dioxide, water, and sunlight to produce glucose and release oxygen.',
    is_published: true,
  },
  {
    id: 2,
    topic: 'tamil_literature',
    question: 'How many couplets (kurals) are in the Thirukkural?',
    options: ['1,000', '1,330', '1,500', '700'],
    correct_index: 1,
    explanation: 'Thirukkural contains 133 chapters with 10 couplets each, totalling 1,330 couplets.',
    is_published: true,
  },
  {
    id: 3,
    topic: 'geography',
    question: 'Which river flows through Chennai and meets the Bay of Bengal near Marina Beach?',
    options: ['Kaveri', 'Vaigai', 'Cooum', 'Thamirabarani'],
    correct_index: 2,
    explanation: 'The Cooum River flows through central Chennai into the Bay of Bengal.',
    is_published: true,
  },
  {
    id: 4,
    topic: 'history',
    question: 'Who is remembered as the "Father of the Indian Constitution"?',
    options: ['Dr. B. R. Ambedkar', 'Mahatma Gandhi', 'Subramania Bharati', 'C. V. Raman'],
    correct_index: 0,
    explanation: 'Dr. B. R. Ambedkar chaired the Drafting Committee of the Indian Constitution.',
    is_published: true,
  },
  {
    id: 5,
    topic: 'general',
    question: 'Which planet in our solar system is known for its prominent ring system?',
    options: ['Mars', 'Venus', 'Saturn', 'Mercury'],
    correct_index: 2,
    explanation: 'Saturn has the brightest, most extensive ring system made of ice and rock particles.',
    is_published: true,
  },
];

export const SAMPLE_GALLERY = [
  {
    id: 1,
    category: 'Book Fair Highlights',
    media_type: 'photo',
    media_url: '/images/bookfair.jpeg',
    caption: 'Year 1 Book Fair gathering at Koyambedu.',
    author_label: 'DYFI Koyambedu Unit',
    parent_consent_confirmed: true,
    is_published: true,
  },
];
