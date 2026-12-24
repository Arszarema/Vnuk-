;(function () {
  const {
    DEFAULT_COVER_IMAGE,
    DEFAULT_LETTER_IMAGE,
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
  } = window.CardLogic

  const STORAGE_KEY = 'mehdi_birth_card_v3'
  const AUDIO_MEDIA_KEY = 'mehdi_custom_nasheed'
  const PHOTO_MEDIA_KEY = 'mehdi_custom_photo'

  function readCard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return mergeCardState(null, DEFAULT_CARD)
      return mergeCardState(JSON.parse(raw), DEFAULT_CARD)
    } catch {
      return mergeCardState(null, DEFAULT_CARD)
    }
  }

  function writeCard(card) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(card))
    } catch {
      // Storage may be unavailable.
    }
  }

  const initialTrack = NASHEED_TRACKS[0]
  const state = {
    card: readCard(),
    activeTrackId: initialTrack.id,
    audioObjectUrl: '',
    audioFileName: '',
    audioSource: initialTrack.audioUrl,
    photoObjectUrl: '',
    hasCustomPhoto: false,
    isPlaying: false,
    autoplayAwaitingGesture: false,
    userPausedExplicitly: false,
    loopEnabled: true,
    isMuted: false,
    activeLyricIdx: 0,
  }

  const els = {
    envelopeGate: document.getElementById('envelope-gate'),
    envelopeOpenBtn: document.getElementById('envelope-open-btn'),
    envelopeSealBtn: document.getElementById('envelope-seal-btn'),
    closeCardBtn: document.getElementById('close-card-btn'),
    siteHeader: document.querySelector('header.topbar'),
    siteMain: document.querySelector('main#top'),
    siteFooter: document.querySelector('footer.footer'),

    navPlayBtn: document.getElementById('nav-play-btn'),
    navIconPlay: document.getElementById('nav-icon-play'),
    navIconPause: document.getElementById('nav-icon-pause'),
    navPlayLabel: document.getElementById('nav-play-label'),

    cardOccasion: document.getElementById('card-occasion'),
    cardDate: document.getElementById('card-date'),
    cardRecipient: document.getElementById('card-recipient'),
    cardHeadline: document.getElementById('card-headline'),
    cardQuote: document.getElementById('card-quote'),
    coverImage: document.getElementById('cover-image'),
    coverAudioBtn: document.getElementById('cover-audio-btn'),
    openCardBtn: document.getElementById('open-card-btn'),

    grandfatherCard: document.getElementById('grandfather'),
    grandfatherSubtitle: document.getElementById('grandfather-subtitle'),
    grandfatherHeading: document.getElementById('grandfather-heading'),
    grandfatherParagraphs: document.getElementById('grandfather-paragraphs'),
    grandfatherClosing: document.getElementById('grandfather-closing'),

    grandmotherCard: document.getElementById('grandmother'),
    grandmotherSubtitle: document.getElementById('grandmother-subtitle'),
    grandmotherHeading: document.getElementById('grandmother-heading'),
    grandmotherParagraphs: document.getElementById('grandmother-paragraphs'),
    grandmotherClosing: document.getElementById('grandmother-closing'),

    gallerySmileImg: document.getElementById('gallery-smile-img'),
    gallerySleepImg: document.getElementById('gallery-sleep-img'),
    meetingVideo: document.getElementById('meeting-video'),
    meetingPlayBtn: document.getElementById('meeting-play-btn'),
    meetingBtnPlayIcon: document.getElementById('meeting-btn-play-icon'),
    meetingBtnPauseIcon: document.getElementById('meeting-btn-pause-icon'),
    meetingPlayLabel: document.getElementById('meeting-play-label'),
    meetingOverlayPlay: document.getElementById('meeting-overlay-play'),
    meetingFullscreenBtn: document.getElementById('meeting-fullscreen-btn'),
    letterImage: document.getElementById('letter-image'),
    photoCaption: document.getElementById('photo-caption'),
    footerYear: document.getElementById('footer-year'),

    trackTabCe: document.getElementById('track-tab-ce'),
    trackTabRu: document.getElementById('track-tab-ru'),
    audioStatusText: document.getElementById('audio-status-text'),
    audioHeading: document.getElementById('audio-heading'),
    audioArtist: document.getElementById('audio-artist'),
    audioBars: document.getElementById('audio-bars'),
    playToggle: document.getElementById('play-toggle'),
    iconPlay: document.getElementById('icon-play'),
    iconPause: document.getElementById('icon-pause'),
    audioSeek: document.getElementById('audio-seek'),
    audioCurrent: document.getElementById('audio-current'),
    audioDuration: document.getElementById('audio-duration'),
    loopToggle: document.getElementById('loop-toggle'),
    muteToggle: document.getElementById('mute-toggle'),
    iconVolOn: document.getElementById('icon-vol-on'),
    iconVolOff: document.getElementById('icon-vol-off'),
    audioError: document.getElementById('audio-error'),
    audioEl: document.getElementById('nasheed-audio'),
    lyricsList: document.getElementById('lyrics-list'),

    copyTextBtn: document.getElementById('copy-text-btn'),
    printCardBtn: document.getElementById('print-card-btn'),
    openEditorBtn: document.getElementById('open-editor'),
    editorDialog: document.getElementById('editor-dialog'),
    editorTitle: document.getElementById('editor-title'),
    closeEditorBtn: document.getElementById('close-editor'),
    editorForm: document.getElementById('editor-form'),
    edUploadAudio: document.getElementById('ed-upload-audio'),
    removeAudioBtn: document.getElementById('remove-audio-btn'),
    edAudioMeta: document.getElementById('ed-audio-meta'),
    audioFileInput: document.getElementById('audio-file-input'),
    edUploadPhoto: document.getElementById('ed-upload-photo'),
    edResetPhoto: document.getElementById('ed-reset-photo'),
    photoFileInput: document.getElementById('photo-file-input'),
    resetDefaultsBtn: document.getElementById('reset-defaults-btn'),
    toast: document.getElementById('toast'),
  }

  let toastTimer
  function showToast(message) {
    clearTimeout(toastTimer)
    els.toast.textContent = message
    els.toast.hidden = false
    toastTimer = setTimeout(() => {
      els.toast.hidden = true
    }, 2600)
  }

  function setHidden(el, shouldHide) {
    if (!el) return
    if (shouldHide) {
      el.setAttribute('hidden', '')
    } else {
      el.removeAttribute('hidden')
    }
  }

  function safeScrollTop() {
    try {
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch {
      window.scrollTo(0, 0)
    }
  }

  function safeFocus(el) {
    if (!el || typeof el.focus !== 'function') return
    try {
      el.focus({ preventScroll: true })
    } catch {
      el.focus()
    }
  }

  function setAudioError(message) {
    if (!message) {
      setHidden(els.audioError, true)
      els.audioError.textContent = ''
      return
    }
    els.audioError.textContent = message
    setHidden(els.audioError, false)
  }

  function attachImageFallback(img, label) {
    img.addEventListener(
      'error',
      () => {
        const box = document.createElement('div')
        box.className = 'image-fallback'
        box.textContent = label
        img.replaceWith(box)
      },
      { once: true },
    )
  }

  function getActiveTrack() {
    return getTrackById(state.activeTrackId)
  }

  function renderParagraphs(container, paragraphs) {
    container.innerHTML = ''
    paragraphs.forEach((text) => {
      const p = document.createElement('p')
      p.textContent = text
      container.appendChild(p)
    })
  }

  function renderLyrics() {
    const sections = getActiveTrack().lyricSections || []
    els.lyricsList.innerHTML = ''
    sections.forEach((section, idx) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'lyric-card'
      if (idx === sections.length - 1 && sections.length % 2 === 1) {
        btn.classList.add('is-wide')
      }
      if (idx === state.activeLyricIdx) {
        btn.classList.add('is-active')
      }
      btn.dataset.index = String(idx)
      btn.dataset.startSec = String(section.startSec)
      btn.setAttribute('aria-current', idx === state.activeLyricIdx ? 'true' : 'false')

      const top = document.createElement('div')
      top.className = 'lyric-card-top'

      const label = document.createElement('span')
      label.className = 'lyric-label'
      label.textContent = section.label

      const time = document.createElement('span')
      time.className = 'lyric-time tabular'
      time.textContent = formatTime(section.startSec)

      top.append(label, time)

      const lines = document.createElement('p')
      lines.className = 'lyric-lines'
      lines.textContent = section.lines.join('\n')

      btn.append(top, lines)
      btn.addEventListener('click', () => jumpToLyricSection(idx, section.startSec))
      els.lyricsList.appendChild(btn)
    })
  }

  function updateActiveLyricHighlight(currentTime) {
    const sections = getActiveTrack().lyricSections || []
    const nextIdx = getActiveLyricIndex(sections, currentTime)
    if (nextIdx === state.activeLyricIdx) return
    state.activeLyricIdx = nextIdx
    const cards = els.lyricsList.querySelectorAll('.lyric-card')
    cards.forEach((card, i) => {
      const isActive = i === nextIdx
      card.classList.toggle('is-active', isActive)
      card.setAttribute('aria-current', isActive ? 'true' : 'false')
    })
  }

  async function jumpToLyricSection(index, startSec) {
    state.activeLyricIdx = index
    const cards = els.lyricsList.querySelectorAll('.lyric-card')
    cards.forEach((card, i) => {
      const isActive = i === index
      card.classList.toggle('is-active', isActive)
      card.setAttribute('aria-current', isActive ? 'true' : 'false')
    })
    if (Number.isFinite(startSec)) {
      els.audioEl.currentTime = startSec
      els.audioCurrent.textContent = formatTime(startSec)
      if (Number.isFinite(els.audioEl.duration) && els.audioEl.duration > 0) {
        els.audioSeek.value = String((startSec / els.audioEl.duration) * 100)
      }
    }
    if (els.audioEl.paused) {
      await togglePlayback()
    }
  }

  function renderTrackTabs() {
    const tabs = [els.trackTabCe, els.trackTabRu]
    tabs.forEach((tab) => {
      if (!tab) return
      const isSelected = tab.dataset.trackId === state.activeTrackId
      tab.classList.toggle('is-active', isSelected)
      tab.setAttribute('aria-selected', String(isSelected))
    })
  }

  function renderCard() {
    const c = state.card
    const track = getActiveTrack()
    els.cardOccasion.textContent = c.occasion
    els.cardDate.textContent = c.dateLine
    els.cardRecipient.textContent = c.recipientLine
    els.cardHeadline.textContent = c.headline
    els.cardQuote.textContent = `«${c.blessingQuote.replace(/^[«"]+|[»"]+$/g, '')}»`

    els.grandfatherSubtitle.textContent = c.grandfatherSubtitle
    els.grandfatherHeading.textContent = c.grandfatherTitle
    renderParagraphs(els.grandfatherParagraphs, c.grandfatherParagraphs)
    els.grandfatherClosing.textContent = c.grandfatherClosing

    els.grandmotherSubtitle.textContent = c.grandmotherSubtitle
    els.grandmotherHeading.textContent = c.grandmotherTitle
    renderParagraphs(els.grandmotherParagraphs, c.grandmotherParagraphs)
    els.grandmotherClosing.textContent = c.grandmotherClosing

    els.photoCaption.textContent = c.photoCaption
    els.footerYear.textContent = c.dateLine

    els.audioHeading.textContent = track.title
    els.audioArtist.textContent = state.audioFileName
      ? `Свой аудиофайл · ${state.audioFileName}`
      : track.subtitle

    const currentPhotoSrc = state.photoObjectUrl || DEFAULT_LETTER_IMAGE
    if (els.letterImage && els.letterImage.getAttribute('src') !== currentPhotoSrc) {
      els.letterImage.setAttribute('src', currentPhotoSrc)
    }

    renderTrackTabs()
    renderLyrics()
    renderAudioState()
  }

  function renderAudioState() {
    const isCustom = Boolean(state.audioObjectUrl)
    els.removeAudioBtn.hidden = !isCustom
    els.edResetPhoto.hidden = !state.hasCustomPhoto

    els.audioStatusText.textContent = state.isPlaying
      ? 'Звучит сейчас'
      : state.autoplayAwaitingGesture
        ? 'Нажмите на экран для звука'
        : 'Готов к воспроизведению'
    els.coverAudioBtn.textContent = state.isPlaying ? 'Поставить на паузу' : 'Послушать нашид'
    els.navPlayLabel.textContent = state.isPlaying ? 'Пауза' : 'Слушать нашид'
    els.edAudioMeta.textContent = isCustom
      ? state.audioFileName || 'Загружен свой файл'
      : 'Встроены оба нашида (чеченский и русский)'

    els.navPlayBtn.setAttribute('aria-pressed', String(state.isPlaying))
    setHidden(els.navIconPlay, state.isPlaying)
    setHidden(els.navIconPause, !state.isPlaying)

    els.playToggle.setAttribute('aria-pressed', String(state.isPlaying))
    els.playToggle.setAttribute(
      'aria-label',
      state.isPlaying ? 'Поставить нашид на паузу' : 'Воспроизвести нашид',
    )
    setHidden(els.iconPlay, state.isPlaying)
    setHidden(els.iconPause, !state.isPlaying)
    els.audioBars.classList.toggle('is-playing', state.isPlaying)

    els.loopToggle.setAttribute('aria-pressed', String(state.loopEnabled))
    els.audioEl.loop = state.loopEnabled

    els.muteToggle.setAttribute('aria-pressed', String(state.isMuted))
    els.muteToggle.setAttribute('aria-label', state.isMuted ? 'Включить звук' : 'Выключить звук')
    setHidden(els.iconVolOn, state.isMuted)
    setHidden(els.iconVolOff, !state.isMuted)
    els.audioEl.muted = state.isMuted

    updateMediaSession()
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return
    try {
      const track = getActiveTrack()
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: track.title,
        artist: 'От дедушки и бабушки · Мяхди',
        album: 'Открытка с рождением внука',
        artwork: [
          {
            src: `${window.location.origin}/src/assets/images/mehdi_cover.jpg`,
            sizes: '1086x1448',
            type: 'image/jpeg',
          },
        ],
      })
      navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused'
    } catch {
      // Ignore MediaSession errors on restricted WebViews.
    }
  }

  function applyAudioSource(url, fileName, isObjectUrl) {
    if (state.audioObjectUrl && state.audioObjectUrl !== url) {
      URL.revokeObjectURL(state.audioObjectUrl)
    }
    state.audioObjectUrl = isObjectUrl ? url : ''
    state.audioSource = url
    state.audioFileName = fileName || ''
    state.isPlaying = false
    els.audioEl.pause()
    els.audioEl.src = url
    els.audioEl.load()
    setAudioError('')
    renderCard()
  }

  async function selectTrack(trackId) {
    const nextTrack = getTrackById(trackId)
    if (nextTrack.id === state.activeTrackId && !state.audioObjectUrl) return
    const shouldPlay = !els.audioEl.paused || state.autoplayAwaitingGesture
    state.autoplayAwaitingGesture = false
    removeGestureUnlock()
    if (state.audioObjectUrl) {
      URL.revokeObjectURL(state.audioObjectUrl)
      state.audioObjectUrl = ''
      state.audioFileName = ''
    }
    state.activeTrackId = nextTrack.id
    state.activeLyricIdx = 0
    state.audioSource = nextTrack.audioUrl
    els.audioEl.pause()
    els.audioEl.src = nextTrack.audioUrl
    els.audioEl.currentTime = 0
    els.audioEl.load()
    els.audioSeek.value = '0'
    els.audioCurrent.textContent = '0:00'
    els.audioDuration.textContent = formatTime(nextTrack.durationSec)
    setAudioError('')
    renderCard()
    if (shouldPlay) {
      await togglePlayback()
    }
  }

  function removeGestureUnlock() {
    document.removeEventListener('pointerdown', onFirstGesture, true)
    document.removeEventListener('keydown', onFirstGesture, true)
  }

  function onFirstGesture(event) {
    if (state.userPausedExplicitly || !els.audioEl.paused) {
      state.autoplayAwaitingGesture = false
      removeGestureUnlock()
      return
    }
    const target = event.target
    if (
      target &&
      target.closest &&
      (target.closest('#play-toggle') ||
        target.closest('#nav-play-btn') ||
        target.closest('#cover-audio-btn') ||
        target.closest('#open-card-btn') ||
        target.closest('.lyric-card') ||
        target.closest('.track-tab') ||
        target.closest('#mute-toggle') ||
        target.closest('#open-editor') ||
        target.closest('#editor-dialog'))
    ) {
      return
    }
    state.autoplayAwaitingGesture = false
    removeGestureUnlock()
    els.audioEl
      .play()
      .then(() => {
        state.isPlaying = true
        setAudioError('')
        renderAudioState()
      })
      .catch(() => {
        state.isPlaying = false
        renderAudioState()
      })
  }

  function attemptAutoplay() {
    if (state.userPausedExplicitly) return
    const playPromise = els.audioEl.play()
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          state.isPlaying = true
          state.autoplayAwaitingGesture = false
          removeGestureUnlock()
          setAudioError('')
          renderAudioState()
        })
        .catch(() => {
          state.isPlaying = false
          state.autoplayAwaitingGesture = true
          setAudioError('')
          renderAudioState()
          document.addEventListener('pointerdown', onFirstGesture, true)
          document.addEventListener('keydown', onFirstGesture, true)
        })
    }
  }

  async function togglePlayback() {
    if (els.audioEl.paused) {
      if (els.meetingVideo && !els.meetingVideo.paused) {
        els.meetingVideo.pause()
      }
      state.userPausedExplicitly = false
      state.autoplayAwaitingGesture = false
      removeGestureUnlock()
      try {
        await els.audioEl.play()
        state.isPlaying = true
        setAudioError('')
      } catch {
        state.isPlaying = false
        setAudioError('Нажмите кнопку «Воспроизвести» ещё раз, чтобы включить нашид.')
      }
    } else {
      state.userPausedExplicitly = true
      state.autoplayAwaitingGesture = false
      removeGestureUnlock()
      els.audioEl.pause()
      state.isPlaying = false
    }
    renderAudioState()
  }

  async function handleAudioFile(file) {
    const check = validateAudioFile(file)
    if (!check.valid) {
      setAudioError(check.error)
      showToast(check.error)
      return
    }
    const url = URL.createObjectURL(file)
    applyAudioSource(url, file.name, true)
    await window.MediaStore.saveMedia(AUDIO_MEDIA_KEY, file, { name: file.name })
    showToast(`Заменён аудиофайл: ${file.name}`)
  }

  async function handlePhotoFile(file) {
    const check = validateImageFile(file)
    if (!check.valid) {
      showToast(check.error)
      return
    }
    if (state.photoObjectUrl) {
      URL.revokeObjectURL(state.photoObjectUrl)
    }
    state.photoObjectUrl = URL.createObjectURL(file)
    state.hasCustomPhoto = true
    await window.MediaStore.saveMedia(PHOTO_MEDIA_KEY, file, { name: file.name })
    renderCard()
    showToast('Фото добавлено в открытку')
  }

  function populateEditor() {
    const f = els.editorForm.elements
    const c = state.card
    f.headline.value = c.headline
    f.dateLine.value = c.dateLine
    f.recipientLine.value = c.recipientLine
    f.occasion.value = c.occasion
    f.blessingQuote.value = c.blessingQuote
    f.grandfatherText.value = joinParagraphs(c.grandfatherParagraphs)
    f.grandmotherText.value = joinParagraphs(c.grandmotherParagraphs)
    f.nasheedTitle.value = c.nasheedTitle
    f.photoCaption.value = c.photoCaption
  }

  function openEditor() {
    populateEditor()
    renderAudioState()
    if (!els.editorDialog.open) {
      if (typeof els.editorDialog.showModal === 'function') {
        els.editorDialog.showModal()
      } else {
        els.editorDialog.setAttribute('open', '')
      }
    }
    safeFocus(els.editorTitle)
  }

  function closeEditor() {
    if (typeof els.editorDialog.close === 'function') {
      els.editorDialog.close()
    } else {
      els.editorDialog.removeAttribute('open')
    }
  }

  async function initStoredMedia() {
    try {
      const audioRecord = await window.MediaStore.loadMedia(AUDIO_MEDIA_KEY)
      if (audioRecord && audioRecord.blob) {
        const url = URL.createObjectURL(audioRecord.blob)
        applyAudioSource(url, audioRecord.meta?.name || 'Свой нашид', true)
      }
      const photoRecord = await window.MediaStore.loadMedia(PHOTO_MEDIA_KEY)
      if (photoRecord && photoRecord.blob) {
        state.photoObjectUrl = URL.createObjectURL(photoRecord.blob)
        state.hasCustomPhoto = true
        renderCard()
      }
    } catch {
      // Fall back silently to embedded audio and baby photos.
    }
  }

  // Events
  els.trackTabCe.addEventListener('click', () => selectTrack('ce'))
  els.trackTabRu.addEventListener('click', () => selectTrack('ru'))

  els.openCardBtn.addEventListener('click', () => {
    els.grandfatherCard.classList.remove('is-pulse')
    els.grandmotherCard.classList.remove('is-pulse')
    void els.grandfatherCard.offsetWidth
    els.grandfatherCard.classList.add('is-pulse')
    els.grandmotherCard.classList.add('is-pulse')
    try {
      document.getElementById('wishes').scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch {
      document.getElementById('wishes').scrollIntoView(true)
    }
    if (els.audioEl.paused) {
      togglePlayback()
    }
  })

  els.coverAudioBtn.addEventListener('click', togglePlayback)
  els.navPlayBtn.addEventListener('click', togglePlayback)
  els.playToggle.addEventListener('click', togglePlayback)

  els.loopToggle.addEventListener('click', () => {
    state.loopEnabled = !state.loopEnabled
    renderAudioState()
  })

  els.muteToggle.addEventListener('click', () => {
    state.isMuted = !state.isMuted
    renderAudioState()
  })

  els.audioSeek.addEventListener('input', () => {
    if (!Number.isFinite(els.audioEl.duration) || els.audioEl.duration <= 0) return
    const nextTime = (Number(els.audioSeek.value) / 100) * els.audioEl.duration
    els.audioEl.currentTime = nextTime
    els.audioCurrent.textContent = formatTime(nextTime)
    updateActiveLyricHighlight(nextTime)
  })

  els.audioEl.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(els.audioEl.duration) && els.audioEl.duration > 0) {
      els.audioDuration.textContent = formatTime(els.audioEl.duration)
    }
  })

  els.audioEl.addEventListener('timeupdate', () => {
    const dur = els.audioEl.duration
    const cur = els.audioEl.currentTime
    els.audioCurrent.textContent = formatTime(cur)
    if (Number.isFinite(dur) && dur > 0) {
      els.audioSeek.value = String((cur / dur) * 100)
    }
    updateActiveLyricHighlight(cur)
  })

  els.audioEl.addEventListener('play', () => {
    state.isPlaying = true
    renderAudioState()
  })

  els.audioEl.addEventListener('pause', () => {
    state.isPlaying = false
    renderAudioState()
  })

  els.audioEl.addEventListener('error', () => {
    state.isPlaying = false
    setAudioError('Не удалось загрузить встроенный аудиофайл.')
    renderAudioState()
  })

  els.edUploadAudio.addEventListener('click', () => els.audioFileInput.click())
  els.audioFileInput.addEventListener('change', (event) => {
    const file = event.target.files?.[0]
    if (file) handleAudioFile(file)
    event.target.value = ''
  })

  els.removeAudioBtn.addEventListener('click', async () => {
    await window.MediaStore.deleteMedia(AUDIO_MEDIA_KEY)
    const active = getActiveTrack()
    applyAudioSource(active.audioUrl, '', false)
    showToast('Возвращён встроенный нашид')
  })

  els.edUploadPhoto.addEventListener('click', () => els.photoFileInput.click())
  els.photoFileInput.addEventListener('change', (event) => {
    const file = event.target.files?.[0]
    if (file) handlePhotoFile(file)
    event.target.value = ''
  })

  els.edResetPhoto.addEventListener('click', async () => {
    await window.MediaStore.deleteMedia(PHOTO_MEDIA_KEY)
    if (state.photoObjectUrl) URL.revokeObjectURL(state.photoObjectUrl)
    state.photoObjectUrl = ''
    state.hasCustomPhoto = false
    els.letterImage.setAttribute('src', DEFAULT_LETTER_IMAGE)
    renderCard()
    showToast('Возвращено памятное фото')
  })

  els.copyTextBtn.addEventListener('click', async () => {
    const text = formatCardPlainText(state.card)
    try {
      await navigator.clipboard.writeText(text)
      showToast('Все пожелания и тексты нашидов скопированы')
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.top = '0'
      area.style.left = '-9999px'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      area.setSelectionRange(0, text.length)
      document.execCommand('copy')
      area.remove()
      showToast('Все пожелания и тексты нашидов скопированы')
    }
  })

  els.printCardBtn.addEventListener('click', () => window.print())
  els.openEditorBtn.addEventListener('click', openEditor)
  els.closeEditorBtn.addEventListener('click', closeEditor)
  els.editorDialog.addEventListener('click', (event) => {
    if (event.target === els.editorDialog) closeEditor()
  })

  els.editorForm.addEventListener('submit', (event) => {
    event.preventDefault()
    const f = els.editorForm.elements
    state.card = mergeCardState(
      {
        headline: f.headline.value,
        dateLine: f.dateLine.value,
        recipientLine: f.recipientLine.value,
        occasion: f.occasion.value,
        blessingQuote: f.blessingQuote.value,
        grandfatherParagraphs: splitParagraphs(f.grandfatherText.value),
        grandmotherParagraphs: splitParagraphs(f.grandmotherText.value),
        nasheedTitle: f.nasheedTitle.value,
        photoCaption: f.photoCaption.value,
        embeddedAudioUrl: state.card.embeddedAudioUrl,
        lyricSections: state.card.lyricSections,
      },
      DEFAULT_CARD,
    )
    writeCard(state.card)
    renderCard()
    closeEditor()
    showToast('Изменения сохранены')
  })

  els.resetDefaultsBtn.addEventListener('click', () => {
    state.card = mergeCardState(null, DEFAULT_CARD)
    writeCard(state.card)
    populateEditor()
    renderCard()
    showToast('Восстановлен исходный текст')
  })

  function setCardSealed(isSealed) {
    document.body.classList.toggle('is-sealed', isSealed)
    ;[els.siteHeader, els.siteMain, els.siteFooter].forEach((node) => {
      if (!node) return
      if (isSealed) {
        node.setAttribute('aria-hidden', 'true')
        node.setAttribute('inert', '')
      } else {
        node.removeAttribute('aria-hidden')
        node.removeAttribute('inert')
      }
    })
  }

  function openEnvelope() {
    if (!els.envelopeGate || els.envelopeGate.hidden) return
    state.userPausedExplicitly = false
    state.autoplayAwaitingGesture = false
    removeGestureUnlock()

    els.envelopeGate.classList.add('is-opening')
    setCardSealed(false)
    safeScrollTop()

    if (els.audioEl.paused) {
      togglePlayback()
    }

    window.setTimeout(() => {
      els.envelopeGate.hidden = true
      els.envelopeGate.classList.remove('is-opening')
      safeFocus(els.cardHeadline)
    }, 520)
  }

  function renderMeetingVideoState() {
    if (!els.meetingVideo) return
    const isPlaying = !els.meetingVideo.paused && !els.meetingVideo.ended
    els.meetingPlayBtn?.setAttribute('aria-pressed', String(isPlaying))
    setHidden(els.meetingBtnPlayIcon, isPlaying)
    setHidden(els.meetingBtnPauseIcon, !isPlaying)
    if (els.meetingPlayLabel) {
      els.meetingPlayLabel.textContent = isPlaying ? 'Пауза' : 'Смотреть видео'
    }
    setHidden(els.meetingOverlayPlay, isPlaying)
  }

  function pauseNasheedForVideo() {
    if (!els.audioEl.paused) {
      els.audioEl.pause()
      state.isPlaying = false
      renderAudioState()
    }
  }

  async function toggleMeetingVideo() {
    if (!els.meetingVideo) return
    if (els.meetingVideo.paused || els.meetingVideo.ended) {
      pauseNasheedForVideo()
      els.meetingVideo.setAttribute('controls', '')
      try {
        await els.meetingVideo.play()
      } catch {
        showToast('Нажмите кнопку воспроизведения прямо на видео.')
      }
    } else {
      els.meetingVideo.pause()
    }
    renderMeetingVideoState()
  }

  els.meetingPlayBtn?.addEventListener('click', toggleMeetingVideo)
  els.meetingOverlayPlay?.addEventListener('click', toggleMeetingVideo)
  els.meetingFullscreenBtn?.addEventListener('click', () => {
    const video = els.meetingVideo
    if (!video) return
    video.setAttribute('controls', '')
    pauseNasheedForVideo()
    if (typeof video.webkitEnterFullscreen === 'function') {
      if (video.paused) {
        video.play().catch(() => {})
      }
      try {
        video.webkitEnterFullscreen()
        return
      } catch {
        // Fall through to standard fullscreen API if needed.
      }
    }
    if (typeof video.requestFullscreen === 'function') {
      video.requestFullscreen().catch(() => {})
    } else if (typeof video.webkitRequestFullscreen === 'function') {
      video.webkitRequestFullscreen()
    } else if (typeof video.msRequestFullscreen === 'function') {
      video.msRequestFullscreen()
    }
  })
  els.meetingVideo?.addEventListener('play', () => {
    els.meetingVideo.setAttribute('controls', '')
    pauseNasheedForVideo()
    renderMeetingVideoState()
  })
  els.meetingVideo?.addEventListener('pause', renderMeetingVideoState)
  els.meetingVideo?.addEventListener('ended', renderMeetingVideoState)

  function closeEnvelope() {
    if (!els.envelopeGate) return
    state.userPausedExplicitly = true
    els.audioEl.pause()
    if (els.meetingVideo && !els.meetingVideo.paused) {
      els.meetingVideo.pause()
    }
    state.isPlaying = false
    renderAudioState()
    renderMeetingVideoState()
    els.envelopeGate.hidden = false
    els.envelopeGate.classList.remove('is-opening')
    setCardSealed(true)
    safeScrollTop()
    safeFocus(els.envelopeOpenBtn)
  }

  els.envelopeOpenBtn?.addEventListener('click', openEnvelope)
  els.envelopeSealBtn?.addEventListener('click', openEnvelope)
  els.closeCardBtn?.addEventListener('click', closeEnvelope)

  attachImageFallback(els.coverImage, 'Дала декъалвойла хьо, Мяхди')
  attachImageFallback(els.gallerySmileImg, 'Тхан хьоме нур')
  attachImageFallback(els.gallerySleepImg, 'Дала синтем лойла')
  attachImageFallback(els.letterImage, 'На добрую память от бабушки и дедушки')

  els.coverImage.setAttribute('src', DEFAULT_COVER_IMAGE)
  els.audioEl.src = initialTrack.audioUrl
  setCardSealed(true)
  renderCard()
  initStoredMedia()

  if ('mediaSession' in navigator && typeof navigator.mediaSession.setActionHandler === 'function') {
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (els.audioEl.paused) togglePlayback()
      })
      navigator.mediaSession.setActionHandler('pause', () => {
        if (!els.audioEl.paused) togglePlayback()
      })
    } catch {
      // Action handlers not supported in all WebViews.
    }
  }

  ;[els.coverImage, els.gallerySmileImg, els.gallerySleepImg, els.letterImage].forEach((img) => {
    if (img && typeof img.decode === 'function') {
      img.decode().catch(() => {})
    }
  })
})()
