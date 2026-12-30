// Reads the captions of the flow simulation aloud: one recording for each stage and language (voice/<lang>/<stage>.mp3, lengths in voice/len.js).
// Made from the captions by tools outside this site; Thai voice Capy Nano TTS, English and Japanese voice Kokoro-82M (both Apache-2.0).
import { getLang } from './i18n.js?v=20261230i';
import { LEN } from './voice/len.js?v=20261230i';

const V = '?v=20261230i', url = (lang, key) => `voice/${lang}/${key}.mp3${V}`;
const el = new Audio(), next = new Audio(); next.preload = 'auto';
let on = localStorage.getItem('flowVoice') !== 'off', now = null, waiting = false, timer = 0; // waiting: the browser wants a click before it plays sound

const end = () => { now = null; waiting = false; clearTimeout(timer); };
el.addEventListener('ended', end); el.addEventListener('error', end);
const play = id => el.play().then(() => { waiting = false; }).catch(e => { if (now !== id) return; now = null; waiting = e.name === 'NotAllowedError' ? id : false; });

export const voice = {
  get on() { return on; },
  set on(v) { on = v; localStorage.setItem('flowVoice', v ? 'on' : 'off'); if (!v) voice.stop(); },
  get busy() { return !!now; },
  stop() { end(); el.pause(); },
  // Reads the caption of this stage; returns its length in seconds, 0 when nothing is read. after: the stage to load in advance.
  say(key, after) {
    voice.stop();
    const lang = getLang(), sec = LEN[lang]?.[key];
    if (!on || !sec) return 0;
    const id = now = { sec };
    el.src = url(lang, key); play(id);
    timer = setTimeout(() => { if (now === id) now = null; }, sec * 1500 + 6000); // a recording that does not arrive must not stop the show
    if (after) next.src = url(lang, after);
    return sec;
  },
};
addEventListener('pointerup', () => { if (waiting && on) { now = waiting; play(now); } });
document.addEventListener('visibilitychange', () => { if (!now) return; if (document.hidden) el.pause(); else play(now); }); // the picture stands still in a hidden tab
