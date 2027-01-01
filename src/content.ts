export const CODE = { day: 12, month: 2 } as const;

export const LOCK_PROMPT = 'Набери дату своего рождения';

export const BALLOON_PROMPT = 'В\u00a0каждом шарике прячется слово о\u00a0тебе. Лопни все!';
export const BALLOON_WORDS = ['Добрая', 'Яркая', 'Смелая', 'Настоящая', 'Неотразимая'] as const;
export const BALLOON_PHRASE = 'Это всё ты';

export const CARDS_PROMPT = 'Три секрета из\u00a0будущего. Чур, открыть все!';

export const PREDICTIONS = [
  'Поездка, о\u00a0которой ты будешь долго рассказывать',
  'Удача там, где ты рискнёшь',
  'Много поводов смеяться до слёз',
] as const;

export const CAKE_PROMPTS = {
  filling: 'Выбери начинку',
  decorate: 'Какой торт без вкусностей? Перетащи их на\u00a0него',
  light: 'Укрась ещё или поднеси спичку к\u00a0свечам',
  blow: 'Загадай желание и задуй свечи взмахом',
} as const;

export const FINALE_TITLE = ['С днём рождения!', 'Оксана'];

/** The letter; only this text carries personal details. */
export const LETTER =
  'Оксана, с днём рождения! Пусть в твои 29 будет много радости, смелых решений и хороших новостей. ' +
  'Оставайся такой же доброй, яркой и настоящей — с тобой рядом теплее. ' +
  'Пусть тебе хватает сил на всё задуманное и времени на отдых без чувства вины. ' +
  'Мне очень повезло дружить с тобой!';
