const TOKEN_KEY = "nichibag_admin_token";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // localStorage bisa diblokir (private mode); login tetap boleh berjalan
    // meski sesi tidak persisten.
  }
};

export const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // abaikan
  }
};

export const isLoggedIn = () => Boolean(getToken());
