/**
 * Cookie configuration helper supporting ubke.org / www.ubke.org
 */

const getCookieDomain = () => {
  if (process.env.COOKIE_DOMAIN) {
    return process.env.COOKIE_DOMAIN;
  }
  if (process.env.NODE_ENV === "production") {
    return ".ubke.org";
  }
  return undefined;
};

const getCookieOptions = (overrides = {}) => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? (process.env.COOKIE_SAMESITE || "lax") : "lax",
    domain: getCookieDomain(),
    path: "/",
    ...overrides,
  };
};

module.exports = {
  getCookieDomain,
  getCookieOptions,
};
