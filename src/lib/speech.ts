// Tiny wrapper around browser SpeechSynthesis so it returns a Promise that
// resolves when the utterance finishes (or is canceled). v0: voices are
// "solved" — we just use whatever the browser has and label them by hint.

const voiceCache = new Map<string, SpeechSynthesisVoice | null>();

function pickVoice(hint: string): SpeechSynthesisVoice | null {
  if (voiceCache.has(hint)) return voiceCache.get(hint)!;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    return null;
  }
  const exact = voices.find((v) => v.name === hint);
  if (exact) {
    voiceCache.set(hint, exact);
    return exact;
  }
  const contains = voices.find((v) =>
    v.name.toLowerCase().includes(hint.toLowerCase())
  );
  if (contains) {
    voiceCache.set(hint, contains);
    return contains;
  }
  // Fallback by index so different hints map to different voices.
  const idx = Math.abs(hashCode(hint)) % voices.length;
  voiceCache.set(hint, voices[idx]);
  return voices[idx];
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return h;
}

export function speak(text: string, voiceHint: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(voiceHint);
    if (v) u.voice = v;
    u.rate = 1.05;
    u.pitch = 1.0;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function primeVoices(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve();
      return;
    }
    const id = window.setInterval(() => {
      if (window.speechSynthesis.getVoices().length > 0) {
        window.clearInterval(id);
        resolve();
      }
    }, 100);
    setTimeout(() => {
      window.clearInterval(id);
      resolve();
    }, 2000);
  });
}

export function cancelSpeech() {
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
