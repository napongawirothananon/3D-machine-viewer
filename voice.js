// Reads the captions of the flow simulation aloud with the voice of the visitor's own device (Web Speech API).
import { getLang } from './i18n.js?v=20261230d';

const synth = window.speechSynthesis;
const TAG = { th: 'th-TH', en: 'en-US', ja: 'ja-JP' };
const pace = { th: 12, en: 14, ja: 6.5 }; // characters a second: a first guess, corrected after every stage
const good = /natural|premium|enhanced|google|online/i;
let on = localStorage.getItem('flowVoice') !== 'off', now = null; // now: the sentence being read

const pick = lang => synth?.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(lang)).sort((a, b) => good.test(b.name) - good.test(a.name))[0];
// "1GR" as letters; remarks in brackets are for the eye only
const spoken = s => s.replace(/\s*[（(][^)）]*[)）]/g, '').replace(/([1-5])GR\b/g, '$1 G R').replace(/\b(GGR|IGR|OFR|TR)\b/g, m => m.split('').join(' ')).replace(/: /g, ', ');

export const voice = {
  get on() { return on; },
  set on(v) { on = v; localStorage.setItem('flowVoice', v ? 'on' : 'off'); if (!v) voice.stop(); },
  has: () => !!pick(getLang()),
  ready(fn) { synth?.addEventListener?.('voiceschanged', fn); },
  get busy() { return !!now; },
  stop() { now = null; synth?.cancel(); },
  // Reads the text; returns the seconds it will probably take, 0 when nothing is read.
  say(text) {
    voice.stop();
    const lang = getLang(), v = on && pick(lang);
    if (!v) return 0;
    const u = new SpeechSynthesisUtterance(spoken(text)), guess = u.text.length / pace[lang];
    u.voice = v; u.lang = TAG[lang]; u.rate = 0.95;
    let t0 = 0;
    u.onstart = () => { t0 = performance.now(); };
    u.onend = () => { if (now !== u) return; now = null; const s = (performance.now() - t0) / 1000; if (t0 && s > 2) pace[lang] = u.text.length / s; };
    u.onerror = () => { if (now === u) now = null; };
    now = u; synth.speak(u);
    setTimeout(() => { if (now === u) now = null; }, guess * 2500 + 4000); // a voice that never reports its end must not stop the show
    return guess;
  },
};
addEventListener('pagehide', () => voice.stop());
