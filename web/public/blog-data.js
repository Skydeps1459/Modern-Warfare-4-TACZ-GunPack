import {
  intlLocale,
  isEnglish,
  siteBaseUrl,
  uiText
} from "./i18n.js?v=20261101-1";

const BLOG_RAW_URL = "https://raw.githubusercontent.com/Skydeps1459/Modern-Warfare-4-TACZ-GunPack/main/web/blog-posts.json";

const dateFormatter = new Intl.DateTimeFormat(intlLocale(), {
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

export function formatBlogDate(value) {
  if (!value) return "--";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "--" : dateFormatter.format(date);
}

export function localizeBlogPost(post) {
  if (!post) return null;
  if (!isEnglish()) {
    return {
      ...post,
      title: post.title || "",
      summary: post.summary || "",
      content: post.content || "",
      tags: Array.isArray(post.tags) ? post.tags : []
    };
  }
  return {
    ...post,
    title: post.titleEn || post.title || "",
    summary: post.summaryEn || post.summary || "",
    content: post.contentEn || post.content || "",
    tags: Array.isArray(post.tagsEn) && post.tagsEn.length > 0
      ? post.tagsEn
      : (Array.isArray(post.tags) ? post.tags : [])
  };
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function loadBlogPosts(baseUrl = siteBaseUrl()) {
  const siteBase = typeof baseUrl === "string"
    ? new URL(baseUrl, document.baseURI)
    : baseUrl;
  const localApi = new URL("api/blog-posts", siteBase);
  localApi.searchParams.set("v", Date.now().toString());
  const staticApi = new URL("api/blog-posts.json", siteBase);
  staticApi.searchParams.set("v", Date.now().toString());
  const liveRaw = new URL(BLOG_RAW_URL);
  liveRaw.searchParams.set("v", Date.now().toString());

  for (const source of [localApi, staticApi, liveRaw]) {
    try {
      const payload = await fetchJson(source);
      if (Array.isArray(payload?.posts)) {
        return [...payload.posts].sort((left, right) =>
          new Date(right.publishedAt || 0).getTime() - new Date(left.publishedAt || 0).getTime()
        );
      }
    } catch (error) {
      console.info(`Blog source unavailable: ${source}`, error.message);
    }
  }
  return [];
}

function appendInlineContent(container, text) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor) {
      container.append(document.createTextNode(text.slice(cursor, match.index)));
    }
    const token = match[0];
    if (token.startsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = token.slice(2, -2);
      container.append(strong);
    } else if (token.startsWith("`")) {
      const code = document.createElement("code");
      code.textContent = token.slice(1, -1);
      container.append(code);
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (linkMatch) {
        const link = document.createElement("a");
        link.textContent = linkMatch[1];
        link.href = linkMatch[2];
        link.rel = "noopener noreferrer";
        link.target = "_blank";
        container.append(link);
      }
    }
    cursor = match.index + token.length;
  }
  if (cursor < text.length) {
    container.append(document.createTextNode(text.slice(cursor)));
  }
}

export function renderBlogMarkdown(markdown, container) {
  container.replaceChildren();
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  let list = null;
  let paragraph = null;

  const flush = () => {
    list = null;
    paragraph = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      flush();
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flush();
      const level = Math.min(4, heading[1].length + 1);
      const element = document.createElement(`h${level}`);
      appendInlineContent(element, heading[2].trim());
      container.append(element);
      continue;
    }

    const listItem = line.match(/^\s*[-*]\s+(.+)$/);
    if (listItem) {
      if (!list) {
        list = document.createElement("ul");
        container.append(list);
      }
      const item = document.createElement("li");
      appendInlineContent(item, listItem[1]);
      list.append(item);
      paragraph = null;
      continue;
    }

    if (line.startsWith("> ")) {
      flush();
      const quote = document.createElement("blockquote");
      appendInlineContent(quote, line.slice(2));
      container.append(quote);
      continue;
    }

    if (!paragraph) {
      paragraph = document.createElement("p");
      appendInlineContent(paragraph, line.trim());
      container.append(paragraph);
    } else {
      paragraph.append(document.createTextNode(" "));
      appendInlineContent(paragraph, line.trim());
    }
    list = null;
  }
}

export function createHomeBlogCard(post) {
  const localized = localizeBlogPost(post);
  const article = document.createElement("article");
  article.className = "blog-card";

  const meta = document.createElement("div");
  meta.className = "update-meta";
  const author = document.createElement("span");
  author.className = "update-version";
  author.textContent = localized.author || "Skydeps1459";
  const time = document.createElement("time");
  time.dateTime = localized.publishedAt || "";
  time.textContent = formatBlogDate(localized.publishedAt);
  meta.append(author, time);

  const heading = document.createElement("h3");
  heading.textContent = localized.title;

  const summary = document.createElement("p");
  summary.textContent = localized.summary
    || uiText("点击阅读作者博客全文。", "Read the full author blog post.");

  article.append(meta, heading, summary);

  if (localized.tags.length > 0) {
    const tags = document.createElement("div");
    tags.className = "blog-tags";
    for (const label of localized.tags) {
      const chip = document.createElement("span");
      chip.className = "blog-tag";
      chip.textContent = label;
      tags.append(chip);
    }
    article.append(tags);
  }

  const link = document.createElement("a");
  link.className = "update-link";
  link.href = `./blog.html#${encodeURIComponent(localized.id)}`;
  link.textContent = uiText("阅读全文", "Read post");
  article.append(link);

  return article;
}
