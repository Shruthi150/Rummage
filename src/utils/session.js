function parseCookies(cookieHeader = '') {
  return cookieHeader.split(';').reduce((cookies, cookie) => {
    const [rawName, ...rawValue] = cookie.trim().split('=');
    if (!rawName) {
      return cookies;
    }

    cookies[decodeURIComponent(rawName)] = decodeURIComponent(rawValue.join('=') || '');
    return cookies;
  }, {});
}

function buildCookie(name, value, maxAgeSeconds) {
  const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(value)}`, 'Path=/', 'SameSite=Lax', 'HttpOnly'];
  if (typeof maxAgeSeconds === 'number') {
    parts.push(`Max-Age=${maxAgeSeconds}`);
  }
  return parts.join('; ');
}

function appendCookie(res, cookieValue) {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', cookieValue);
    return;
  }

  const nextCookies = Array.isArray(existing) ? existing.concat(cookieValue) : [existing, cookieValue];
  res.setHeader('Set-Cookie', nextCookies);
}

function setSessionCookie(res, token) {
  appendCookie(res, buildCookie('rummage_session', token, 60 * 60 * 24 * 7));
}

function setSignupCookie(res, token) {
  appendCookie(res, buildCookie('rummage_signup_token', token, 60 * 10));
}

function setThemeCookie(res, theme) {
  appendCookie(res, buildCookie('rummage_theme', theme, 60 * 60 * 24 * 365));
}

function clearAuthCookies(res) {
  appendCookie(res, buildCookie('rummage_session', '', 0));
  appendCookie(res, buildCookie('rummage_signup_token', '', 0));
}

function getCookieValue(req, name) {
  const cookies = parseCookies(req.headers.cookie || '');
  return cookies[name] || '';
}

module.exports = {
  parseCookies,
  setSessionCookie,
  setSignupCookie,
  setThemeCookie,
  clearAuthCookies,
  getCookieValue
};