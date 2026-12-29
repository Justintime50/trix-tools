// Decodes the HTML entities Trix stores in escaped tweet embeds, such as &amp; and &mdash;
function decodeHtmlEntities(text) {
  if (typeof document === 'undefined') {
    return text.replace(/&(lt|gt|quot|apos|amp|mdash|ndash|nbsp|#\d+|#x[\da-f]+);/gi, (match, entity) => {
      const named = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&', mdash: '—', ndash: '–', nbsp: '\u00a0' };
      if (entity[0] !== '#') {
        return named[entity.toLowerCase()] ?? match;
      }
      const code = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    });
  }
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
}

// Leaves status links that are already part of a tweet blockquote alone
function replaceOutsideTweets(html, pattern, replacer) {
  return html
    .split(/(<blockquote class="twitter-tweet"[\s\S]*?<\/blockquote>)/gi)
    .map((part, index) => (index % 2 ? part : part.replace(pattern, replacer)))
    .join('');
}

/**
 * Render Twitter embeds as blockquotes with loading placeholders.
 * @param {string} html
 * @returns {string}
 */
export function renderTwitterEmbeds(html) {
  // Unescape Twitter blockquotes only
  html = html.replace(
    /&lt;blockquote class="twitter-tweet"([\s\S]*?)&gt;([\s\S]*?)&lt;\/blockquote&gt;/gi,
    (match, attrs, inner) =>
      `<blockquote class="twitter-tweet"${decodeHtmlEntities(attrs)}><div class="trix-tools-tweet-loading">Loading tweet…</div>${decodeHtmlEntities(
        inner
      )}</blockquote>`
  );
  // Remove any escaped script tags from Trix content
  html = html.replace(/&lt;script[\s\S]*?&lt;\/script&gt;/gi, '');

  // Replace Twitter/X status links (plain or inside <a>) with blockquote embed + loading
  // x.com urls are not supported, we convert them to twitter.com for embedding
  html = replaceOutsideTweets(
    html,
    /<a[^>]*href="(https?:\/\/(?:x\.com|twitter\.com)\/([a-zA-Z0-9_]+)\/status\/(\d+)[^\s"<]*)"[^>]*>.*?<\/a>/g,
    (match, url) => {
      const twitterUrl = url.replace('x.com', 'twitter.com');
      return `<blockquote class="twitter-tweet"><div class="trix-tools-tweet-loading">Loading tweet…</div><a href="${twitterUrl}"></a></blockquote>`;
    }
  );
  html = replaceOutsideTweets(
    html,
    /(https?:\/\/(?:x\.com|twitter\.com)\/([a-zA-Z0-9_]+)\/status\/(\d+)[^\s<]*)/g,
    (match, url) => {
      const twitterUrl = url.replace('x.com', 'twitter.com');
      return `<blockquote class="twitter-tweet"><div class="trix-tools-tweet-loading">Loading tweet…</div><a href="${twitterUrl}"></a></blockquote>`;
    }
  );

  // Inject Twitter widgets.js script after rendering, if needed
  setTimeout(() => {
    if (
      typeof document !== 'undefined' &&
      document.body &&
      html.includes('class="twitter-tweet"') &&
      !document.querySelector('script[src*="platform.twitter.com/widgets.js"]')
    ) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://platform.twitter.com/widgets.js';
      document.body.appendChild(script);
    }
  }, 0);

  return html;
}
