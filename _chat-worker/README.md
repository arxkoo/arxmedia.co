# ARX website chat (optional)

The chat field in the homepage hero works straight away: with no setup it answers from a
built-in list of ARX and ISEKAI ZERO answers (in `js/site.js`).

To have Claude answer instead, deploy `worker.js` as a Cloudflare Worker:

1. In Cloudflare, go to **Workers & Pages → Create → Worker**, and paste in `worker.js`.
2. Under the Worker's **Settings → Variables and Secrets**, add a secret named
   `ANTHROPIC_API_KEY` with your Anthropic API key. The key stays on Cloudflare and
   never reaches the browser.
3. If the site is served from another domain, edit `ALLOWED_ORIGINS` at the top of `worker.js`.
4. Deploy, copy the Worker URL, and paste it into `CHAT_ENDPOINT` near the bottom of
   `js/site.js`, for example `var CHAT_ENDPOINT = 'https://arx-chat.yourname.workers.dev';`

The Worker only answers questions about ARX and ISEKAI ZERO, and the site falls back to the
built-in answers if the Worker is unreachable.
