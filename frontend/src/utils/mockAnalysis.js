// API client for the ScamLens backend.
// (The file keeps its original name so existing imports keep working.)
// Each function returns the same result shape the pages already expect:
//   analyzeMessage -> { score, level, indicators, phrases, urls, recommendations }
//   analyzeUrl     -> { score, level, indicators, details, recommendations }
//   analyzeQr      -> { decoded, type, score, level, indicators, recommendations, details }
import { API_BASE_URL } from '../config.js';

async function request(path, options) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error('Cannot reach the ScamLens server. Please make sure the backend is running.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // response had no JSON body
  }

  if (!response.ok) {
    const detail = data && typeof data.detail === 'string' ? data.detail : null;
    throw new Error(detail || 'The analysis failed. Please try again.');
  }
  return data;
}

const postJson = (path, body) =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const analyzeMessage = (text) => postJson('/api/analyze/message', { text });

export const analyzeUrl = (input) => postJson('/api/analyze/url', { url: input.trim() });

export function analyzeQr(file) {
  const form = new FormData();
  form.append('file', file);
  return request('/api/analyze/qr', { method: 'POST', body: form });
}
