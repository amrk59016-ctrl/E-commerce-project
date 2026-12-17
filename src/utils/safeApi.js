const LOCAL_USERS_KEY = 'exclusive_local_users';
const LOCAL_ADDRESSES_KEY = 'exclusive_addresses';
const LOCAL_ORDERS_KEY = 'exclusive_local_orders';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browser contexts.
  }
}

export async function hashPassword(password) {
  const value = String(password || '');
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const bytes = new TextEncoder().encode(value);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `plain:${value}`;
}

/**
 * Calls the optional Express `/api` backend without introducing a hard import
 * dependency on `src/api.js` before team branches are merged.
 */
export async function tryApi(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    return { available: false, ok: false, status: 0, data: null, error: null };
  }

  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    return { available: false, ok: false, status: res.status, data: null, error: null };
  }

  if (res.status === 404 || res.status >= 500) {
    return { available: false, ok: false, status: res.status, data: null, error: null };
  }

  if (!res.ok) {
    return {
      available: true,
      ok: false,
      status: res.status,
      data,
      error: typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`,
    };
  }

  return { available: true, ok: true, status: res.status, data, error: null };
}

export async function registerLocalUser({ name, email, password }) {
  const users = readJson(LOCAL_USERS_KEY, []);
  const normalized = email.trim().toLowerCase();
  const exists = users.some((u) => u.email === normalized);
  if (exists) {
    return { ok: false, duplicate: true };
  }

  const passwordHash = await hashPassword(password);
  const record = {
    name: name.trim(),
    email: normalized,
    address: 'Kingston, 5236, United State',
    passwordHash,
  };
  writeJson(LOCAL_USERS_KEY, [...users, record]);
  return {
    ok: true,
    user: { name: record.name, email: record.email, address: record.address },
  };
}

export async function authenticateLocalUser({ email, password }) {
  const users = readJson(LOCAL_USERS_KEY, []);
  const normalized = email.trim().toLowerCase();
  const found = users.find((u) => u.email === normalized);

  if (found) {
    const passwordHash = await hashPassword(password);
    if (found.passwordHash !== passwordHash) {
      return { ok: false, mismatch: true };
    }
    return {
      ok: true,
      user: { name: found.name, email: found.email, address: found.address || '' },
    };
  }

  // Allow demo login on frontend-only mode when no user registry blocks it.
  return {
    ok: true,
    user: {
      name: normalized === 'rimel1111@gmail.com' ? 'Md Rimel' : email.split('@')[0] || 'Exclusive Member',
      email: normalized,
      address: 'Kingston, 5236, United State',
    },
  };
}

export async function updateLocalUserProfile({ previousEmail, name, email, address, currentPassword, newPassword }) {
  const users = readJson(LOCAL_USERS_KEY, []);
  const prevNorm = String(previousEmail || '').trim().toLowerCase();
  const nextNorm = String(email || '').trim().toLowerCase();
  const idx = users.findIndex((u) => u.email === prevNorm);

  if (idx !== -1 && newPassword) {
    const currentHash = await hashPassword(currentPassword);
    if (users[idx].passwordHash && users[idx].passwordHash !== currentHash) {
      return { ok: false, wrongCurrentPassword: true };
    }
  }

  const nextPasswordHash = newPassword ? await hashPassword(newPassword) : idx !== -1 ? users[idx].passwordHash : undefined;
  const updatedRecord = {
    name: name.trim(),
    email: nextNorm,
    address: address.trim(),
    ...(nextPasswordHash ? { passwordHash: nextPasswordHash } : {}),
  };

  if (idx !== -1) {
    const nextUsers = [...users];
    nextUsers[idx] = updatedRecord;
    writeJson(LOCAL_USERS_KEY, nextUsers);
  } else {
    writeJson(LOCAL_USERS_KEY, [...users, updatedRecord]);
  }

  return {
    ok: true,
    user: { name: updatedRecord.name, email: updatedRecord.email, address: updatedRecord.address },
  };
}

export function loadSavedAddresses(fallbackName, fallbackAddress) {
  const saved = readJson(LOCAL_ADDRESSES_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  return [
    {
      id: 'default-home',
      label: 'Home',
      recipient: fallbackName || 'Md Rimel',
      street: fallbackAddress || 'Kingston, 5236, United State',
      city: 'New York',
      phone: '+8801611112222',
      isDefault: true,
    },
  ];
}

export function saveAddresses(addresses) {
  writeJson(LOCAL_ADDRESSES_KEY, addresses);
}

export function loadLocalOrders(lastOrder) {
  const stored = readJson(LOCAL_ORDERS_KEY, []);
  if (lastOrder && !stored.some((o) => o.id === lastOrder.id)) {
    const next = [lastOrder, ...stored];
    writeJson(LOCAL_ORDERS_KEY, next);
    return next;
  }
  return stored;
}
