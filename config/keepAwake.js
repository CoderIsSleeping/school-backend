// Render's free plan puts the server to sleep after 15 minutes without a request.
// While it is running, visit our own public address every 10 minutes so it stays on.
const TEN_MINUTES = 10 * 60 * 1000;

const keepAwake = () => {
  const publicUrl = process.env.RENDER_EXTERNAL_URL; // set by Render, absent on a local computer
  if (!publicUrl) return;

  setInterval(async () => {
    try {
      const res = await fetch(`${publicUrl}/api/health`, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) console.error(`Keep-awake ping failed: ${res.status}`);
    } catch (err) {
      console.error('Keep-awake ping failed:', err.message);
    }
  }, TEN_MINUTES).unref();
};

module.exports = keepAwake;
