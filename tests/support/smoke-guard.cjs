// Development smoke tests only. Never configure this for deployment.
if (process.env.NODE_ENV === "production") throw new Error("Smoke guard is development-only");
const { syncBuiltinESMExports } = require("node:module");
const mail = require("nodemailer");
mail.createTransport = () => ({
  verify: async () => true,
  sendMail: async () => ({ messageId: "mock-only", accepted: [], rejected: [] }),
  close() {},
});
function check(value) {
  const raw = value?.url || value;
  const hostname = typeof raw === "string" || raw instanceof URL
    ? new URL(raw).hostname : raw?.hostname || raw?.host || "";
  if (/(^|\.)(openai\.com|anthropic\.com|deepseek\.com|sendgrid\.com|resend\.com|elevenlabs\.io|generativelanguage\.googleapis\.com)$/i.test(hostname)) {
    throw new Error("Smoke guard blocked paid AI or email provider");
  }
}
const originalFetch = globalThis.fetch;
globalThis.fetch = (url, options) => {
  check(url);
  return originalFetch(url, options);
};
for (const protocol of ["http", "https"]) {
  const mod = require(`node:${protocol}`);
  for (const method of ["request", "get"]) {
    const original = mod[method];
    mod[method] = function (url, ...args) {
      check(url);
      return original.call(this, url, ...args);
    };
  }
}
syncBuiltinESMExports();
