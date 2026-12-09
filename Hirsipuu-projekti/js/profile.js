const KEYS = {
    PROFILE: "hirsipuu_profile",
    SETTINGS: "hirsipuu_settings",
    SAVED_GAME: "hirsipuu_saved_game"
};

// --- PELAAJAPROFIILI ---
export function getProfile() {
    const defaultProfile = { nickname: "Pelaaja" };
    try {
        const data = localStorage.getItem(KEYS.PROFILE);
        return data ? { ...defaultProfile, ...JSON.parse(data) } : defaultProfile;
    } catch {
        return defaultProfile;
    }
}

export function saveNickname(nickname) {
    const clean = nickname.trim().slice(0, 20);
    if (!clean) return false;
    localStorage.setItem(KEYS.PROFILE, JSON.stringify({ nickname: clean }));
    return true;
}

// --- KÄYTTÄJÄN ASETUKSET ---
export function getSettings() {
    const defaultSettings = { soundEnabled: true, darkMode: false };
    try {
        const data = localStorage.getItem(KEYS.SETTINGS);
        return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
    } catch {
        return defaultSettings;
    }
}

export function updateSettings(partialSettings) {
    const updated = { ...getSettings(), ...partialSettings };
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
}

// --- KESKENERÄISEN PELIN TALLENNUS & PALAUTUS ---
export function saveUnfinishedGame(state) {
    if (!state || state.isGameOver || !state.word) {
        clearUnfinishedGame();
        return;
    }
    localStorage.setItem(KEYS.SAVED_GAME, JSON.stringify(state));
}

export function loadUnfinishedGame() {
    try {
        const data = localStorage.getItem(KEYS.SAVED_GAME);
        return data ? JSON.parse(data) : null;
    } catch {
        clearUnfinishedGame();
        return null;
    }
}

export function clearUnfinishedGame() {
    localStorage.removeItem(KEYS.SAVED_GAME);
}

// --- ÄÄNITEHOSTEET (Web Audio API) ---
let audioCtx = null;

function playTone(freq, type, duration, delay = 0) {
    if (!getSettings().soundEnabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + duration);
}

export const sound = {
    correct: () => {
        playTone(523.25, "sine", 0.15);
        playTone(659.25, "sine", 0.2, 0.08);
    },
    wrong: () => playTone(180, "sawtooth", 0.25),
    win: () => {
        playTone(523.25, "triangle", 0.15, 0);
        playTone(659.25, "triangle", 0.15, 0.12);
        playTone(783.99, "triangle", 0.15, 0.24);
        playTone(1046.50, "triangle", 0.4, 0.36);
    },
    lose: () => {
        playTone(300, "sawtooth", 0.25, 0);
        playTone(250, "sawtooth", 0.25, 0.2);
        playTone(190, "sawtooth", 0.5, 0.4);
    }
};
