const { ipKeyGenerator } = require('express-rate-limit');

// Render's network adds several proxies, so req.ip can be one of theirs and shared by everyone.
// It passes the visitor's real address in this header, which visitors can't fake.
const visitorKey = (req) => ipKeyGenerator(req.get('cf-connecting-ip') || req.ip);

module.exports = visitorKey;
