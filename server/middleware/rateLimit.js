const LOOPBACK = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];

// Fixed-window limit per client IP, kept in memory per process.
// If the proxy hides the client IP it is skipped, because one shared counter
// would let a single visitor block everyone.
module.exports = ({ windowMs, max }) => {
  const clients = new Map();

  return (req, res, next) => {
    const ip = req.ip;
    if (!ip || LOOPBACK.includes(ip)) return next();

    const now = Date.now();

    if (clients.size > 10000) {
      for (const [key, entry] of clients) {
        if (entry.resetAt <= now) clients.delete(key);
      }
    }

    let entry = clients.get(ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      clients.set(ip, entry);
    }

    entry.count += 1;
    if (entry.count <= max) return next();

    res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
    return res.status(429).json({
      message: "Too many requests. Please try again later.",
    });
  };
};
