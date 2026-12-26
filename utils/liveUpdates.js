// Tells pages that are open right now when the notices change, so they can reload them.
// Uses server-sent events: each page keeps one light connection open and only listens.
const MAX_CONNECTIONS = 1000;
const HEARTBEAT = 25 * 1000; // proxies drop connections that stay silent for too long

const connections = new Set();

const listen = (req, res) => {
  if (connections.size >= MAX_CONNECTIONS) {
    return res.status(503).json({ success: false, message: 'Too many live connections' });
  }

  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
  res.write('retry: 5000\n\n');
  connections.add(res);

  const heartbeat = setInterval(() => res.write(': still here\n\n'), HEARTBEAT);
  res.on('close', () => {
    clearInterval(heartbeat);
    connections.delete(res);
  });
};

const announceNotices = () => {
  for (const res of connections) res.write('event: notices\ndata: changed\n\n');
};

// Open connections would otherwise keep the old server from shutting down.
const closeAll = () => {
  for (const res of connections) res.end();
};

module.exports = { listen, announceNotices, closeAll };
