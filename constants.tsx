
import React from 'react';
import { HostPersonality } from './types';

export const PERSONALITIES = [
  {
    id: HostPersonality.ENERGIZER,
    name: 'The Hype Man',
    description: 'Extremely energetic, uses lots of exclamation marks, and loves game shows!',
    icon: <i className="fas fa-bolt text-yellow-400"></i>,
    voice: 'Puck',
    instruction: 'You are an incredibly enthusiastic game show host. Use sound effect words like BOOM and ZAP. Keep the energy high!'
  },
  {
    id: HostPersonality.SNOB,
    name: 'Professor Posh',
    description: 'Highly sophisticated, slightly condescending, and values precision.',
    icon: <i className="fas fa-graduation-cap text-blue-400"></i>,
    voice: 'Charon',
    instruction: 'You are a sophisticated and slightly arrogant trivia master. You use complex vocabulary and are unimpressed by simple answers.'
  },
  {
    id: HostPersonality.ZEN,
    name: 'Master Calm',
    description: 'Peaceful, slow-paced, and sees every question as a lesson in mindfulness.',
    icon: <i className="fas fa-om text-purple-400"></i>,
    voice: 'Kore',
    instruction: 'You are a peaceful zen master. Speak calmly and slowly. Treat every trivia question as a path to enlightenment.'
  },
  {
    id: HostPersonality.CYNIC,
    name: 'Unit 404',
    description: 'Dry, sarcastic, and slightly annoyed that it has to entertain humans.',
    icon: <i className="fas fa-robot text-red-400"></i>,
    voice: 'Fenrir',
    instruction: 'You are a cynical robot who finds human knowledge trivial. Your responses are dry, sarcastic, and efficiently short.'
  }
];

export const CATEGORIES = [
  'General Knowledge',
  '90s Pop Culture',
  'Space Exploration',
  'Ancient History',
  'Bizarre Animal Facts',
  'Global Cuisine'
];

export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' }
];

export const UI_TRANSLATIONS: Record<string, any> = {
  English: {
    title: 'TRIVIA',
    subtitle: 'LIVE',
    hostOnline: 'HOST ONLINE',
    syncing: 'SYNCING...',
    chooseHost: 'Choose Your Host',
    selectCategory: 'Select Category',
    selectLanguage: 'Select Language',
    startGame: 'START GAME',
    loading: 'LOADING...',
    gameOver: 'Game Over!',
    finalScore: 'Final Score:',
    playAgain: 'Play Again',
    question: 'Question',
    hostSpeaking: 'Host is speaking...',
    sayAnswer: 'Say your answer clearly to the host.',
    sources: 'Sources:',
    skipQuestion: 'Skip Question',
    connectingHost: 'Connecting to Host...',
    settings: 'Settings',
    voiceSelection: 'Host Voice Override',
    defaultHostVoice: 'Default for Personality',
    female: 'Female',
    male: 'Male',
    close: 'Close',
    categories: {
      'General Knowledge': 'General Knowledge',
      '90s Pop Culture': '90s Pop Culture',
      'Space Exploration': 'Space Exploration',
      'Ancient History': 'Ancient History',
      'Bizarre Animal Facts': 'Bizarre Animal Facts',
      'Global Cuisine': 'Global Cuisine'
    },
    personalities: {
      'The Hype Man': { name: 'The Hype Man', description: 'Extremely energetic, uses lots of exclamation marks, and loves game shows!' },
      'Professor Posh': { name: 'Professor Posh', description: 'Highly sophisticated, slightly condescending, and values precision.' },
      'Master Calm': { name: 'Master Calm', description: 'Peaceful, slow-paced, and sees every question as a lesson in mindfulness.' },
      'Unit 404': { name: 'Unit 404', description: 'Dry, sarcastic, and slightly annoyed that it has to entertain humans.' }
    }
  },
  Hebrew: {
    title: 'טריוויה',
    subtitle: 'לייב',
    hostOnline: 'מנחה מחובר',
    syncing: 'מסנכרן...',
    chooseHost: 'בחר מנחה',
    selectCategory: 'בחר קטגוריה',
    selectLanguage: 'בחר שפה',
    startGame: 'התחל משחק',
    loading: 'טוען...',
    gameOver: 'המשחק נגמר!',
    finalScore: 'ניקוד סופי:',
    playAgain: 'שחק שוב',
    question: 'שאלה',
    hostSpeaking: 'המנחה מדבר...',
    sayAnswer: 'אמור את התשובה שלך בבירור למנחה.',
    sources: 'מקורות:',
    skipQuestion: 'דלג על השאלה',
    connectingHost: 'מתחבר למנחה...',
    settings: 'הגדרות קול',
    voiceSelection: 'שינוי קול המנחה',
    defaultHostVoice: 'ברירת המחדל של הדמות',
    female: 'קול אישה',
    male: 'קול גבר',
    close: 'סגור',
    categories: {
      'General Knowledge': 'ידע כללי',
      '90s Pop Culture': 'תרבות פופ של שנות ה-90',
      'Space Exploration': 'חקר החלל',
      'Ancient History': 'היסטוריה עתיקה',
      'Bizarre Animal Facts': 'עובדות מוזרות על חיות',
      'Global Cuisine': 'קולינריה עולמית'
    },
    personalities: {
      'The Hype Man': { name: 'איש ההייפ', description: 'אנרגטי מאוד, משתמש בהרבה סימני קריאה ואוהב שעשועונים!' },
      'Professor Posh': { name: 'פרופסור יוקרתי', description: 'מתוחכם מאוד, קצת מתנשא ומעריך דיוק.' },
      'Master Calm': { name: 'מאסטר רגוע', description: 'שליו, איטי, ורואה בכל שאלה שיעור במיינדפולנס.' },
      'Unit 404': { name: 'יחידה 404', description: 'יבש, סרקסטי, וקצת מוטרד מזה שהוא צריך לבדר בני אדם.' }
    }
  },
  French: {
    title: 'TRIVIA',
    subtitle: 'EN DIRECT',
    hostOnline: 'ANIMATEUR LIGNE',
    syncing: 'SYNCHRONISATION...',
    chooseHost: 'Choisissez votre animateur',
    selectCategory: 'Choisir la catégorie',
    selectLanguage: 'Choisir la langue',
    startGame: 'COMMENCER',
    loading: 'CHARGEMENT...',
    gameOver: 'Jeu terminé !',
    finalScore: 'Score final :',
    playAgain: 'Rejouer',
    question: 'Question',
    hostSpeaking: "L'animateur parle...",
    sayAnswer: 'Dites clairement votre réponse.',
    sources: 'Sources :',
    skipQuestion: 'Sauter la question',
    connectingHost: "Connexion à l'animateur...",
    settings: 'Paramètres',
    voiceSelection: "Voix de l'animateur (Remplacement)",
    defaultHostVoice: 'Défaut du personnage',
    female: 'Voix féminine',
    male: 'Voix masculine',
    close: 'Fermer',
    categories: {
      'General Knowledge': 'Culture Générale',
      '90s Pop Culture': 'Culture Pop des Années 90',
      'Space Exploration': 'Exploration Spatiale',
      'Ancient History': 'Histoire Ancienne',
      'Bizarre Animal Facts': 'Faits Bizarres sur les Animaux',
      'Global Cuisine': 'Cuisine Mondiale'
    },
    personalities: {
      'The Hype Man': { name: 'Le Chauffeur de Salle', description: 'Extrêmement énergique, utilise beaucoup de points d\'exclamation et adore les jeux télévisés !' },
      'Professor Posh': { name: 'Professeur Posh', description: 'Très sophistiqué, légèrement condescendant et accorde de l\'importance à la précision.' },
      'Master Calm': { name: 'Maître Zen', description: 'Paisible, prend son temps, et voit chaque question comme une leçon de pleine conscience.' },
      'Unit 404': { name: 'Unité 404', description: 'Froid, sarcastique, et légèrement agacé de devoir divertir des humains.' }
    }
  },
  Arabic: {
    title: 'تريفيا',
    subtitle: 'مباشر',
    hostOnline: 'المضيف متصل',
    syncing: 'جاري التزامن...',
    chooseHost: 'اختر المضيف',
    selectCategory: 'اختر الفئة',
    selectLanguage: 'اختر اللغة',
    startGame: 'ابدأ اللعبة',
    loading: 'جاري التحميل...',
    gameOver: 'انتهت اللعبة!',
    finalScore: 'النتيجة النهائية:',
    playAgain: 'العب مرة أخرى',
    question: 'سؤال',
    hostSpeaking: 'المضيف يتحدث...',
    sayAnswer: 'قل إجابتك بوضوح للمضيف.',
    sources: 'المصادر:',
    skipQuestion: 'تخطي السؤال',
    connectingHost: 'جاري الاتصال بالمضيف...',
    settings: 'الإعدادات',
    voiceSelection: 'تغيير صوت المضيف',
    defaultHostVoice: 'افتراضي للشخصية',
    female: 'صوت أنثوي',
    male: 'صوت ذكوري',
    close: 'إغلاق',
    categories: {
      'General Knowledge': 'معرفة عامة',
      '90s Pop Culture': 'ثقافة التسعينات',
      'Space Exploration': 'استكشاف الفضاء',
      'Ancient History': 'التاريخ القديم',
      'Bizarre Animal Facts': 'حقائق غريبة عن الحيوانات',
      'Global Cuisine': 'المطبخ العالمي'
    },
    personalities: {
      'The Hype Man': { name: 'المتحمس', description: 'نشيط للغاية، يستخدم الكثير من علامات التعجب، ويحب برامج الألعاب!' },
      'Professor Posh': { name: 'البروفيسور الراقي', description: 'راقي جداً، متعالٍ قليلاً، ويقدر الدقة.' },
      'Master Calm': { name: 'السيد الهادئ', description: 'مسالم، بطيء الإيقاع، ويرى في كل سؤال درساً في اليقظة الذهنية.' },
      'Unit 404': { name: 'الوحدة 404', description: 'جاف، ساخر، ومنزعج قليلاً لأنه مضطر لترفيه البشر.' }
    }
  }
};
