function isInsideTag(source, offset) {
  const before = source.slice(0, offset);
  return before.lastIndexOf('<') > before.lastIndexOf('>');
}

/**
 * Replace plain image links with <img> tags.
 * @param {string} html
 * @returns {string}
 */
export function renderImageLinks(html) {
  return html.replace(
    /(https?:\/\/[^\s"'<>]+?\.(jpg|jpeg|png|gif|webp|svg))/gi,
    (match, _url, _extension, offset, source) => {
      // Leave image URLs that are inside an HTML tag, such as an existing <img> or <a>, alone
      if (isInsideTag(source, offset)) {
        return match;
      }
      return `<img src="${match}" style="max-width:100%;height:auto;">`;
    }
  );
}
