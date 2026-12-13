// All successful API responses must be JSON (including null for a guest session).
export async function api(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch('/api' + path, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  } catch {
    throw new Error('Cannot connect to the server. Check your connection and run npm run server.');
  }
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); }
  catch {
    throw new Error(res.status >= 500 || !text.trim() ? 'Backend unavailable. Run npm run server and check MongoDB Atlas.' : 'Unexpected server response. Check the API configuration.');
  }
  if (!res.ok) throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status}).`);
  return data;
}
