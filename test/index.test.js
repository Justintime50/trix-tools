import { assert, describe, it, vi } from 'vitest';

import { registerTrixPlugin, renderTrixContent } from '../index.js';

describe('standard html', function () {
  it('returns standard html', function () {
    const html = renderTrixContent('<b>Bold Text</b>');
    assert.equal(html, '<b>Bold Text</b>');
  });
});

describe('codeBlocks plugin', function () {
  it('returns an html code block with language when triple backticks are provided', function () {
    const html = renderTrixContent('```python<br />foo = "hello world"<br />```');
    assert.equal(html, '<pre><code class="language-python">foo = "hello world"\n</code></pre>');
  });

  it('returns an html code block with language and no linebreaks when triple backticks are provided', function () {
    const html = renderTrixContent('```python foo = "hello world"```');
    assert.equal(html, '<pre><code class="language-python">foo = "hello world"</code></pre>');
  });

  it('returns an html code block without language when triple backticks are provided', function () {
    const html = renderTrixContent('```<br />foo = "hello world"<br />```');
    assert.equal(html, '<pre><code>foo = "hello world"\n</code></pre>');
  });

  it('escapes single backticks inside triple backticks', function () {
    const html = renderTrixContent('```shell<br /># My `var` is important<br />```');
    assert.equal(html, '<pre><code class="language-shell"># My &#96;var&#96; is important\n</code></pre>');
  });
});

describe('inlineCode plugin', function () {
  it('returns an html code wrapper when single backticks are provided', function () {
    const html = renderTrixContent('`myCode`');
    assert.equal(html, '<code>myCode</code>');
  });
});

describe('images plugin', function () {
  it('returns an html image tag when an image link is provided', function () {
    const html = renderTrixContent('https://example.com/image.png');
    assert.equal(html, '<img src="https://example.com/image.png" style="max-width:100%;height:auto;">');

    const existing = '<figure class="attachment"><img src="https://example.com/image.png"></figure>';
    assert.equal(renderTrixContent(existing), existing);
    assert.equal(renderTrixContent(html), html);
  });
});

describe('twitter plugin', function () {
  it('returns an embedded tweet blockquote when provided a twitter link', async function () {
    const html = renderTrixContent('https://twitter.com/Justintime_50/status/123');
    assert.equal(
      html,
      '<blockquote class="twitter-tweet"><div class="trix-tools-tweet-loading">Loading tweet…</div><a href="https://twitter.com/Justintime_50/status/123"></a></blockquote>'
    );

    assert.equal(renderTrixContent('<a href="https://twitter.com/Justintime_50/status/123">View tweet</a>'), html);

    vi.stubGlobal('document', undefined);
    try {
      assert.equal(renderTrixContent('https://twitter.com/Justintime_50/status/123'), html);
      assert.equal(
        renderTrixContent(
          '&lt;blockquote class="twitter-tweet"&gt;Tom &amp; Jerry &mdash; &#33; &#x41;&lt;/blockquote&gt;'
        ),
        '<blockquote class="twitter-tweet"><div class="trix-tools-tweet-loading">Loading tweet…</div>Tom & Jerry — ! A</blockquote>'
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('returns an embedded tweet blockquote when provided an x link', function () {
    const html = renderTrixContent('https://x.com/Justintime_50/status/123');
    assert.equal(
      html,
      '<blockquote class="twitter-tweet"><div class="trix-tools-tweet-loading">Loading tweet…</div><a href="https://twitter.com/Justintime_50/status/123"></a></blockquote>'
    );
  });

  it('returns an embedded tweet blockquote when provided a twitter blockquote', function () {
    const blockquote =
      '<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Tom &amp; Jerry <a href="https://t.co/abc">pic.twitter.com/abc</a></p>&mdash; Justintime50 (@Justintime_50) <a href="https://twitter.com/Justintime_50/status/123?ref_src=abc">December 7, 2023</a></blockquote>';
    const escaped = blockquote.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = renderTrixContent(
      `${escaped} &lt;script async src="https://platform.twitter.com/widgets.js" charset="utf-8"&gt;&lt;/script&gt;`
    );
    assert.equal(
      html,
      '<blockquote class="twitter-tweet"><div class="trix-tools-tweet-loading">Loading tweet…</div><p lang="en" dir="ltr">Tom &amp; Jerry <a href="https://t.co/abc">pic.twitter.com/abc</a></p>&mdash; Justintime50 (@Justintime_50) <a href="https://twitter.com/Justintime_50/status/123?ref_src=abc">December 7, 2023</a></blockquote> '
    );
    assert.equal(renderTrixContent(blockquote), blockquote);
  });
});

describe('youtube plugin', function () {
  it('returns an embedded youtube iframe when provided a youtube shorts link', function () {
    const html = renderTrixContent('https://youtube.com/shorts/abc?si=xyz');
    assert.equal(
      html,
      '<iframe width="560" height="315" src="https://youtube.com/embed/abc?si=xyz" frameborder="0" allowfullscreen></iframe>'
    );
  });

  it('returns an embedded youtube iframe when provided a youtube.com link', function () {
    const html = renderTrixContent('https://www.youtube.com/watch?v=abc123');
    assert.equal(
      html,
      '<iframe width="560" height="315" src="https://youtube.com/embed/abc123" frameborder="0" allowfullscreen></iframe>'
    );
  });

  it('returns an embedded youtube iframe when provided a youtube.com link even if wrapped by trix with an <a> tag', function () {
    const html = renderTrixContent(
      '<a href="https://www.youtube.com/watch?v=abc123">https://www.youtube.com/watch?v=abc123</a>'
    );
    assert.equal(
      html,
      '<iframe width="560" height="315" src="https://youtube.com/embed/abc123" frameborder="0" allowfullscreen></iframe>'
    );

    const link = '<a href="https://www.youtube.com/watch?v=abc123">Watch this</a>';
    assert.equal(renderTrixContent(link), link);
  });

  it('returns an embedded youtube iframe when provided a youtu.be link', function () {
    const html = renderTrixContent('https://www.youtu.be/abc123');
    assert.equal(
      html,
      '<iframe width="560" height="315" src="https://youtube.com/embed/abc123" frameborder="0" allowfullscreen></iframe>'
    );
  });

  it('returns an embedded youtube iframe when provided a youtube embedded iframe', function () {
    const html = renderTrixContent(
      '&lt;iframe width="560" height="315" src="https://www.youtube.com/embed/abc123?si=xyz" title="youtube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen&gt;&lt;/iframe&gt;'
    );
    assert.equal(
      html,
      '<iframe width="560" height="315" src="https://www.youtube.com/embed/abc123?si=xyz" title="youtube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'
    );
  });
});

describe('custom plugin', function () {
  it('registers and uses a custom plugin when provided', function () {
    registerTrixPlugin('custom', (html) => {
      return html.replace(/foo/g, 'bar');
    });
    const html = renderTrixContent('foo', { custom: true });
    assert.equal(html, 'bar');
  });
});
