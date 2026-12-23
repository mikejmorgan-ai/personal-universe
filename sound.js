// A soft pad made on the spot: sine layers, one quiet overtone and a low-pass filter. Silent until someone picks a tone.
const Sound = (() => {
  const TONES = { 528: ['Warm', 'Uplifting'], 432: ['Grounded', 'Spacious'], 639: ['Connection', 'People'] };
  const LEVEL = .11, FADE = 2.6; let ac = null, out = null, voice = null, hz = 0, low = false;
  const glide = (p, v, s) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s); };
  function pad(f) {
    const g = ac.createGain(), lp = ac.createBiquadFilter(), all = []; g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = Math.min(950, f * 1.5); lp.Q.value = .3; lp.connect(g); g.connect(out);
    for (const [k, a, off] of [[.25, .34, 0], [.5, .42, -.35], [.5, .3, .35], [1, .26, 0], [1, .12, .6], [2, .035, 0]]) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f * k + off; v.gain.value = a; o.connect(v); v.connect(lp); o.start(); all.push(o); }
    const slow = ac.createOscillator(), depth = ac.createGain(); slow.frequency.value = .07; depth.gain.value = 130; slow.connect(depth); depth.connect(lp.frequency); slow.start(); all.push(slow); // the filter breathes
    glide(g.gain, 1, FADE);
    return { end() { glide(g.gain, 0, FADE); for (const o of all) o.stop(ac.currentTime + FADE + .1); setTimeout(() => g.disconnect(), (FADE + .4) * 1000); } };
  }
  function set(f) { // call from a press
    f = TONES[f] ? +f : 0; if (f === hz) return true; const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    if (f && !ac) { ac = new C(); out = ac.createGain(); out.gain.value = LEVEL; out.connect(ac.destination); }
    voice?.end(); voice = null; hz = f; if (f) { ac.resume().catch(() => {}); voice = pad(f); } return true;
  }
  document.addEventListener('visibilitychange', () => { if (ac && hz) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
  return { TONES, set, get hz() { return hz; }, get state() { return ac?.state; }, duck(on) { if (ac && on !== low) { low = on; glide(out.gain, on ? LEVEL * .4 : LEVEL, .7); } }, get node() { return out; } };
})();
