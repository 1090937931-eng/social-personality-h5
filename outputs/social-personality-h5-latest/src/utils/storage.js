(() => {
const KEY = "social_test_state";

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function clearState() {
  localStorage.removeItem(KEY);
}

window.SocialPersonalityStorage = { loadState, saveState, clearState };
})();
