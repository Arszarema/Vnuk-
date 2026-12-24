(function (root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) {
    module.exports = api
  } else {
    root.CardLogic = api
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULT_COVER_IMAGE = '/src/assets/images/mehdi_cover.jpg'
  const DEFAULT_LETTER_IMAGE = '/src/assets/images/mehdi_cherkesska.jpg'
  const EMBEDDED_NASHEED_URL = '/assets/aistudio/____________________b4776d97.mp3'
  const EMBEDDED_NASHEED_RU_URL = '/assets/aistudio/________________1__6e65116c.mp3'

  const ALLOWED_AUDIO_EXTENSIONS = ['.mp3', '.m4a', '.aac', '.wav', '.ogg', '.flac', '.webm']
  const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

  const DEFAULT_LYRIC_SECTIONS = [
    {
      id: 'intro',
      label: 'Вступление',
      startSec: 0,
      lines: [
        'Йа АллахӀ, хьуна хастам бу...',
        'Тхан доьзале еъначу серлонна...',
      ],
    },
    {
      id: 'verse1',
      label: 'Куплет 1',
      startSec: 35,
      lines: [
        'Везачу Делан доккха совгӀат хилла,',
        'ХӀокху маьлхан дуьнен чу ваьлла хьо.',
        'Тхан дегнашна синтем, йовхо елла,',
        'ЙоьӀан кӀант, тхан хьоме Мяхди, веъна хьо.',
      ],
    },
    {
      id: 'chorus1',
      label: 'Припев',
      startSec: 61,
      lines: [
        'АллахӀа ларвойла хьо, сан жима Мяхди,',
        'Маликаша гуо бина ларвойла хьо!',
        'Нийсачу новкъахь ког чӀагӀбелла,',
        'Сий долу муъмин стаг хилла кхуьийла хьо!',
      ],
    },
    {
      id: 'verse2',
      label: 'Куплет 2',
      startSec: 89,
      lines: [
        'Къуръанан серло хьан коьртехь лепийла,',
        'Хьанал рицкъа даима хьуна хилийла.',
        'Вайн дайша лелийна гӀиллакх, яхь ларъеш,',
        'Халкъана тешаме кӀант хьо хилийла.',
      ],
    },
    {
      id: 'chorus2',
      label: 'Припев',
      startSec: 117,
      lines: [
        'АллахӀа ларвойла хьо, сан жима Мяхди,',
        'Маликаша гуо бина ларвойла хьо!',
        'Нийсачу новкъахь ког чӀагӀбелла,',
        'Сий долу муъмин стаг хилла кхуьийла хьо!',
      ],
    },
    {
      id: 'bridge',
      label: 'Бридж',
      startSec: 145,
      lines: [
        'Могаш-маьрша волуш, деха дахар лойла,',
        'Цамгарех, халонех Везачо ларвойла.',
        'Хьан даго хьоьхург дикане кхочийла,',
        'Дала декъала войла хьо, сан хьоме Мяхди!',
      ],
    },
    {
      id: 'outro',
      label: 'Концовка',
      startSec: 171,
      lines: [
        'АллахӀумма амин, йа Раббаль-Ӏаламин...',
        'Дала декъала войла хьо, Мяхди...',
      ],
    },
  ]

  const RUSSIAN_LYRIC_SECTIONS = [
    {
      id: 'ru-intro',
      label: 'Вступление',
      startSec: 0,
      lines: [
        'Хвала Всевышнему за этот светлый час...',
        'За дар бесценный, что согрел сегодня нас...',
      ],
    },
    {
      id: 'ru-verse1',
      label: 'Куплет 1',
      startSec: 27,
      lines: [
        'Как яркий луч, посланник доброты,',
        'В этот прекрасный мир явился ты.',
        'Сын нашей дочери, отрада для души,',
        'Храни тебя Всевышний, наш малыш.',
      ],
    },
    {
      id: 'ru-chorus1',
      label: 'Припев',
      startSec: 54,
      lines: [
        'Да благословит тебя Аллах, наш дорогой Мяхди!',
        'Пусть ангелы хранят тебя на жизненном пути!',
        'В вере и в исламе, в мире и добре,',
        'Пусть светлым и счастливым будет каждый день в судьбе!',
      ],
    },
    {
      id: 'ru-verse2',
      label: 'Куплет 2',
      startSec: 82,
      lines: [
        'Пусть свет Корана озаряет каждый шаг,',
        'И отступает пред тобой любой незримый враг.',
        'Расти достойным, честным, с чистою душой,',
        'Опорой для родителей, с открытым сердцем и большой мечтой.',
      ],
    },
    {
      id: 'ru-chorus2',
      label: 'Припев',
      startSec: 109,
      lines: [
        'Да благословит тебя Аллах, наш дорогой Мяхди!',
        'Пусть ангелы хранят тебя на жизненном пути!',
        'В вере и в исламе, в мире и добре,',
        'Пусть светлым и счастливым будет каждый день в судьбе!',
      ],
    },
    {
      id: 'ru-bridge',
      label: 'Бридж',
      startSec: 136,
      lines: [
        'Здоровья крепкого и долгих светлых лет,',
        'Убережет пусть Милостивый от тревог и бед.',
        'Пусть гордостью для всей семьи ты станешь, наш родной,',
        'И милость Господа всегда пребудет над тобой.',
      ],
    },
    {
      id: 'ru-outro',
      label: 'Концовка',
      startSec: 164,
      lines: [
        'Хвала Всевышнему, Владыке всех миров...',
        'Да благословит тебя Аллах, Мяхди...',
        'Аминь, аминь...',
      ],
    },
  ]

  const NASHEED_TRACKS = [
    {
      id: 'ce',
      tabLabel: 'На чеченском',
      title: 'ЙоьӀан кӀант Мяхди',
      subtitle: 'На чеченском языке · Семейное посвящение',
      audioUrl: EMBEDDED_NASHEED_URL,
      durationSec: 202,
      lyricSections: DEFAULT_LYRIC_SECTIONS,
    },
    {
      id: 'ru',
      tabLabel: 'На русском',
      title: 'Хвала Всевышнему (Мяхди)',
      subtitle: 'На русском языке · Семейное посвящение',
      audioUrl: EMBEDDED_NASHEED_RU_URL,
      durationSec: 196,
      lyricSections: RUSSIAN_LYRIC_SECTIONS,
    },
  ]

  function getTrackById(trackId) {
    return NASHEED_TRACKS.find((track) => track.id === trackId) || NASHEED_TRACKS[0]
  }

  const DEFAULT_CARD = {
    occasion: 'С рождением внука',
    recipientLine: 'Сан хьоме йоьӀан кӀант',
    headline: 'Мяхди',
    blessingQuote: 'АлхьамдулиллахӀ, хьо тхуна веллачу Везачу АллахӀана хастам бу!',
    grandfatherTitle: 'От дедушки',
    grandfatherSubtitle: 'Благословение и напутствие',
    grandfatherParagraphs: [
      'Сан хьоме йоьӀан кӀант Мяхди! Дала декъала войла хьо хӀокху дуьнен чу валарца! АлхьамдулиллахӀ, хьо тхуна веллачу Везачу АллахӀана хастам бу!',
      'Сан кӀант, Дала иманехь, исламехь, беркатехь кхиавойла хьо. Хьан даг чохь АллахӀе болу безам а, вайн Пайхамаран (саллаллахӀу ӀалайхӀи ва саллам) суннат а даима чӀагӀлойла.',
      'Могаш-маьрша а волуш, хьайн дена-нанна муьтӀахь а, тешаме а доьзалхо хилла кхуьийла хьо. Далла везаш а, нахана везаш а, гӀиллакх-оьздангалла а, яхь а йолуш, динна а, халкъана а пайдехь волу дика муъмин стаг а, майра къонах а хилла дӀахӀоттийла хьо!',
      'Дала шен къинхетамца ларвойла хьо массо а вочу хӀуманах. Амин, йа Раббаль-Ӏаламин!',
    ],
    grandfatherClosing: 'Амин, йа Раббаль-Ӏаламин!',
    grandmotherTitle: 'От бабушки',
    grandmotherSubtitle: 'С нежностью и молитвой',
    grandmotherParagraphs: [
      'Сан жима дог, сан хьоме Мяхди! Марша вогӀийла хьо хӀокху дуьнен чу, сан йоьӀан кӀант! АллахӀа декъала войла хьо, сан нур!',
      'Дала хьуна ирсе а, беркате а, деха а дахар лойла. Хьан некъ цӀена а, сирла а хуьлда, хьан дахар иманца а, диканца а, къинхетамца а дуьзна хуьлда.',
      'Дала шен Ӏуналлехь ларвойла хьо вочу бӀаьргах а, цамгарех а, массо а баланах а. Хьайн дена-нанна а, тхуна а хьоьгара дуккха а хазахетарш а, дозалла а гойтийла Везачу Дала!',
      'Могаш-маьрша а волуш, даима АллахӀан дикачу лайшна юкъахь хилла кхуьийла хьо. Амин!',
    ],
    grandmotherClosing: 'Амин!',
    signature: 'Дедушка и бабушка',
    dateLine: '27 октября 2026',
    photoCaption: 'Дала декъала войла хьо, Мяхди',
    nasheedTitle: 'ЙоьӀан кӀант Мяхди',
    nasheedArtist: 'Семейное посвящение · В честь рождения внука',
    embeddedAudioUrl: EMBEDDED_NASHEED_URL,
    lyricSections: DEFAULT_LYRIC_SECTIONS,
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
    const total = Math.floor(seconds)
    const mins = Math.floor(total / 60)
    const secs = total % 60
    return `${mins}:${String(secs).padStart(2, '0')}`
  }

  function getActiveLyricIndex(sections, currentTime) {
    if (!Array.isArray(sections) || sections.length === 0) return -1
    if (!Number.isFinite(currentTime) || currentTime < 0) return 0
    let active = 0
    for (let i = 0; i < sections.length; i += 1) {
      const start = Number(sections[i]?.startSec)
      if (Number.isFinite(start) && currentTime >= start) {
        active = i
      }
    }
    return active
  }

  function splitParagraphs(rawText) {
    const normalized = String(rawText || '').replace(/\r\n/g, '\n').trim()
    if (!normalized) return []
    const byBlankLine = normalized
      .split(/\n{2,}/)
      .map((part) => part.replace(/\n+/g, ' ').trim())
      .filter(Boolean)
    return byBlankLine.length > 0 ? byBlankLine : [normalized]
  }

  function joinParagraphs(paragraphs) {
    if (!Array.isArray(paragraphs)) return ''
    return paragraphs.map((p) => String(p || '').trim()).filter(Boolean).join('\n\n')
  }

  function getExtension(name) {
    const clean = String(name || '').trim().toLowerCase()
    const idx = clean.lastIndexOf('.')
    return idx >= 0 ? clean.slice(idx) : ''
  }

  function validateAudioFile(file) {
    if (!file || typeof file.name !== 'string') {
      return { valid: false, error: 'Не удалось прочитать аудиофайл.' }
    }
    const ext = getExtension(file.name)
    const type = String(file.type || '').toLowerCase()
    const isMimeAudio = type.startsWith('audio/')
    const isAllowedExt = ALLOWED_AUDIO_EXTENSIONS.includes(ext)
    if (!isMimeAudio && !isAllowedExt) {
      return {
        valid: false,
        error: 'Выберите аудиофайл в формате MP3, M4A, WAV, OGG или FLAC.',
      }
    }
    if (typeof file.size === 'number' && file.size > 50 * 1024 * 1024) {
      return { valid: false, error: 'Размер аудиофайла не должен превышать 50 МБ.' }
    }
    return { valid: true, error: '' }
  }

  function validateImageFile(file) {
    if (!file || typeof file.name !== 'string') {
      return { valid: false, error: 'Не удалось прочитать файл изображения.' }
    }
    const ext = getExtension(file.name)
    const type = String(file.type || '').toLowerCase()
    const isMimeImage = type.startsWith('image/')
    const isAllowedExt = ALLOWED_IMAGE_EXTENSIONS.includes(ext)
    if (!isMimeImage && !isAllowedExt) {
      return {
        valid: false,
        error: 'Выберите фотографию в формате JPG, PNG или WebP.',
      }
    }
    if (typeof file.size === 'number' && file.size > 15 * 1024 * 1024) {
      return { valid: false, error: 'Размер фотографии не должен превышать 15 МБ.' }
    }
    return { valid: true, error: '' }
  }

  function formatCardPlainText(card) {
    const safe = mergeCardState(card, DEFAULT_CARD)
    const lines = [
      `${safe.recipientLine} ${safe.headline} · ${safe.occasion} · ${safe.dateLine}`,
      '',
      `«${safe.blessingQuote}»`,
      '',
      safe.grandfatherTitle,
      ...safe.grandfatherParagraphs.flatMap((p) => [p, '']),
      safe.grandmotherTitle,
      ...safe.grandmotherParagraphs.flatMap((p) => [p, '']),
      'Нашид (на чеченском): ЙоьӀан кӀант Мяхди',
      '',
      ...DEFAULT_LYRIC_SECTIONS.flatMap((s) => [`[${s.label}]`, ...s.lines, '']),
      'Нашид (на русском): Хвала Всевышнему (Мяхди)',
      '',
      ...RUSSIAN_LYRIC_SECTIONS.flatMap((s) => [`[${s.label}]`, ...s.lines, '']),
      safe.signature,
    ]
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
  }

  function mergeCardState(saved, defaults = DEFAULT_CARD) {
    const src = saved && typeof saved === 'object' ? saved : {}
    const pickText = (key) => {
      const val = src[key]
      if (typeof val === 'string' && val.trim().length > 0) return val.trim()
      return defaults[key]
    }
    const pickArray = (key) => {
      if (Array.isArray(src[key])) {
        const cleaned = src[key].map((p) => String(p || '').trim()).filter(Boolean)
        if (cleaned.length > 0) return cleaned
      }
      return [...defaults[key]]
    }
    const sections =
      Array.isArray(src.lyricSections) && src.lyricSections.length > 0
        ? src.lyricSections
        : defaults.lyricSections.map((s) => ({ ...s, lines: [...s.lines] }))

    return {
      occasion: pickText('occasion'),
      recipientLine: pickText('recipientLine'),
      headline: pickText('headline'),
      blessingQuote: pickText('blessingQuote'),
      grandfatherTitle: pickText('grandfatherTitle'),
      grandfatherSubtitle: pickText('grandfatherSubtitle'),
      grandfatherParagraphs: pickArray('grandfatherParagraphs'),
      grandfatherClosing: pickText('grandfatherClosing'),
      grandmotherTitle: pickText('grandmotherTitle'),
      grandmotherSubtitle: pickText('grandmotherSubtitle'),
      grandmotherParagraphs: pickArray('grandmotherParagraphs'),
      grandmotherClosing: pickText('grandmotherClosing'),
      signature: pickText('signature'),
      dateLine: pickText('dateLine'),
      photoCaption: pickText('photoCaption'),
      nasheedTitle: pickText('nasheedTitle'),
      nasheedArtist: pickText('nasheedArtist'),
      embeddedAudioUrl:
        typeof src.embeddedAudioUrl === 'string' && src.embeddedAudioUrl.trim().length > 0
          ? src.embeddedAudioUrl.trim()
          : defaults.embeddedAudioUrl,
      lyricSections: sections,
    }
  }

  return {
    DEFAULT_COVER_IMAGE,
    DEFAULT_LETTER_IMAGE,
    EMBEDDED_NASHEED_URL,
    EMBEDDED_NASHEED_RU_URL,
    DEFAULT_LYRIC_SECTIONS,
    RUSSIAN_LYRIC_SECTIONS,
    NASHEED_TRACKS,
    getTrackById,
    DEFAULT_CARD,
    formatTime,
    getActiveLyricIndex,
    splitParagraphs,
    joinParagraphs,
    validateAudioFile,
    validateImageFile,
    formatCardPlainText,
    mergeCardState,
  }
})
