// "Type portrait": a short, warm name for the reader's two most distinctive traits.
// Portrait name = noun of the strongest pole + adjective of the second ("المنظّم الهادئ").
// Each factor has two poles: 'high' (percent > 50) and 'low' (percent < 50).
// Names use the conventional generic form of Arabic titles; the descriptions speak to "you".

export const PORTRAIT_POLES = Object.freeze({
  extraversion: {
    high: { noun: 'صانع الأجواء', adjective: 'الاجتماعي', phrase: 'تشحن طاقتك من الناس' },
    low: { noun: 'المُنصت', adjective: 'العميق', phrase: 'تفضّل الحديث العميق على الصخب' },
  },
  agreeableness: {
    high: { noun: 'الرفيق', adjective: 'الودود', phrase: 'قلبك قريب ممن حولك' },
    low: { noun: 'صاحب الرأي', adjective: 'المستقل', phrase: 'تقول ما تراه صحيحاً بوضوح' },
  },
  conscientiousness: {
    high: { noun: 'المنظّم', adjective: 'المنضبط', phrase: 'تخطط وتنهي ما تبدأ' },
    low: { noun: 'العفوي', adjective: 'المرن', phrase: 'تتأقلم مع المفاجآت بسهولة' },
  },
  emotionalStability: {
    high: { noun: 'الثابت', adjective: 'الهادئ', phrase: 'يبقى بالك هادئاً حين يضطرب غيرك' },
    low: { noun: 'الحسّاس', adjective: 'المرهف', phrase: 'تشعر بالأشياء بعمق' },
  },
  intellect: {
    high: { noun: 'المفكّر', adjective: 'المبدع', phrase: 'تحب الأفكار الجديدة والخيال' },
    low: { noun: 'العملي', adjective: 'الواقعي', phrase: 'تحكم على الأمور بنتائجها' },
  },
});

/** Shown when no trait stands out (every score within PORTRAIT_MIN_DISTANCE of 50). */
export const BALANCED_PORTRAIT = Object.freeze({
  name: 'المتوازن',
  tagline: 'تقف قرب المنتصف في سماتك الخمس، وتتكيّف مع كل موقف بما يناسبه.',
});
