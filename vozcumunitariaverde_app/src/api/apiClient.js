// Local development API client (mock) using localStorage.

const STORAGE_KEYS = {
  token: 'dev_access_token',
  users: 'dev_users',
  reports: 'dev_reports',
  otps: 'dev_otps',
  resets: 'dev_resets'
};

const wait = (ms = 150) => new Promise((res) => setTimeout(res, ms));

const readJSON = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const ensureData = () => {
  if (!readJSON(STORAGE_KEYS.users, null)) writeJSON(STORAGE_KEYS.users, []);
  if (!readJSON(STORAGE_KEYS.reports, null)) writeJSON(STORAGE_KEYS.reports, []);
  if (!readJSON(STORAGE_KEYS.otps, null)) writeJSON(STORAGE_KEYS.otps, {});
  if (!readJSON(STORAGE_KEYS.resets, null)) writeJSON(STORAGE_KEYS.resets, {});
};

ensureData();

const auth = {
  me: async () => {
    await wait();
    const token = localStorage.getItem(STORAGE_KEYS.token);
    if (!token) {
      const err = new Error('Not authenticated');
      err.status = 401;
      throw err;
    }
    const users = readJSON(STORAGE_KEYS.users, []);
    const user = users.find((u) => u.email === token);
    if (!user) {
      const err = new Error('User not found');
      err.status = 401;
      throw err;
    }
    return user;
  },
  logout: (redirect) => {
    localStorage.removeItem(STORAGE_KEYS.token);
    if (typeof redirect === 'string' && redirect.length) {
      window.location.href = redirect;
    }
  },
  redirectToLogin: (redirect) => {
    window.location.href = `/login?from=${encodeURIComponent(redirect || '/')}`;
  },
  loginViaEmailPassword: async (email, password) => {
    await wait();
    const users = readJSON(STORAGE_KEYS.users, []);
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }
    localStorage.setItem(STORAGE_KEYS.token, user.email);
    return { access_token: user.email };
  },
  loginWithProvider: (provider, redirect) => {
    const users = readJSON(STORAGE_KEYS.users, []);
    const email = `dev_${provider}@local`;
    let user = users.find((u) => u.email === email);
    if (!user) {
      user = { id: `u_${Date.now()}`, email, name: `${provider} user`, role: 'user' };
      users.push(user);
      writeJSON(STORAGE_KEYS.users, users);
    }
    localStorage.setItem(STORAGE_KEYS.token, user.email);
    if (redirect) window.location.href = redirect;
  },
  register: async ({ email, password }) => {
    await wait();
    const users = readJSON(STORAGE_KEYS.users, []);
    if (users.find((u) => u.email === email)) {
      const err = new Error('Email already registered');
      err.status = 400;
      throw err;
    }
    const newUser = { id: `u_${Date.now()}`, email, password, name: '', role: 'user' };
    users.push(newUser);
    writeJSON(STORAGE_KEYS.users, users);
    const otps = readJSON(STORAGE_KEYS.otps, {});
    otps[email] = '123456';
    writeJSON(STORAGE_KEYS.otps, otps);
    return { ok: true };
  },
  verifyOtp: async ({ email, otpCode }) => {
    await wait();
    const otps = readJSON(STORAGE_KEYS.otps, {});
    if (otps[email] !== otpCode) {
      const err = new Error('Invalid OTP');
      err.status = 400;
      throw err;
    }
    localStorage.setItem(STORAGE_KEYS.token, email);
    return { access_token: email };
  },
  resendOtp: async (email) => {
    await wait();
    const otps = readJSON(STORAGE_KEYS.otps, {});
    otps[email] = '123456';
    writeJSON(STORAGE_KEYS.otps, otps);
    return { ok: true };
  },
  resetPasswordRequest: async (email) => {
    await wait();
    const users = readJSON(STORAGE_KEYS.users, []);
    const user = users.find((u) => u.email === email);
    if (!user) return { ok: true };
    const token = `reset_${Date.now()}`;
    const resets = readJSON(STORAGE_KEYS.resets, {});
    resets[token] = email;
    writeJSON(STORAGE_KEYS.resets, resets);
    return { resetToken: token };
  },
  resetPassword: async ({ resetToken, newPassword }) => {
    await wait();
    const resets = readJSON(STORAGE_KEYS.resets, {});
    const email = resets[resetToken];
    if (!email) {
      const err = new Error('Invalid reset token');
      err.status = 400;
      throw err;
    }
    const users = readJSON(STORAGE_KEYS.users, []);
    const user = users.find((u) => u.email === email);
    if (!user) {
      const err = new Error('User not found');
      err.status = 400;
      throw err;
    }
    user.password = newPassword;
    writeJSON(STORAGE_KEYS.users, users);
    delete resets[resetToken];
    writeJSON(STORAGE_KEYS.resets, resets);
    return { ok: true };
  },
  setToken: (token) => {
    localStorage.setItem(STORAGE_KEYS.token, token);
  }
};

const entities = {
  Report: {
    list: async (sort = '-created_date', limit = 100) => {
      await wait();
      const reports = readJSON(STORAGE_KEYS.reports, []);
      const sorted = reports.slice().sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
    },
    create: async (data) => {
      await wait();
      const reports = readJSON(STORAGE_KEYS.reports, []);
      const id = `r_${Date.now()}`;
      const newReport = { id, ...data, created_date: new Date().toISOString(), status: 'aberto' };
      reports.unshift(newReport);
      writeJSON(STORAGE_KEYS.reports, reports);
      return newReport;
    },
    update: async (id, updates) => {
      await wait();
      const reports = readJSON(STORAGE_KEYS.reports, []);
      const idx = reports.findIndex((r) => r.id === id);
      if (idx === -1) {
        const err = new Error('Report not found');
        err.status = 404;
        throw err;
      }
      reports[idx] = { ...reports[idx], ...updates };
      writeJSON(STORAGE_KEYS.reports, reports);
      return reports[idx];
    }
  }
};

export const apiClient = { auth, entities };
