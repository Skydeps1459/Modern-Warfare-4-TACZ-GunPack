import {
  intlLocale,
  isEnglish,
  siteBaseUrl,
  uiText
} from "./i18n.js?v=20261101-1";

const OWNER_LOGIN = "Skydeps1459";
const OWNER_ID = 317516594;
const GITHUB_BLOG_ISSUES_API =
  "https://api.github.com/repos/Skydeps1459/Modern-Warfare-4-TACZ-GunPack/issues?state=open&labels=blog&creator=Skydeps1459&per_page=30";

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

export function normalizeBlogIssue(issue) {
  if (!issue) return null;
  if (issue.id && typeof issue.content === "string") return issue;
  if (issue.pull_request) return null;
  if (issue.state && issue.state !== "open") return null;

  const userId = Number(issue.user?.id);
  const userLogin = String(issue.user?.login || "").toLowerCase();
  if (userId !== OWNER_ID && userLogin !== OWNER_LOGIN.toLowerCase()) {
    return null;
  }

  const rawBody = String(issue.body || "").replace(/\r\n/g, "\n");
  const enSplit = rawBody.split(/\n---en---\n/i);
  const content = (enSplit[0] || "").trim();
  const contentEn = (enSplit[1] || "").trim();
  const summarize = (text) => text
    .replace(/^#{1,4}\s+.*$/gm, "")
    .replace(/[#>*`\[\]()\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

  const labels = Array.isArray(issue.labels)
    ? issue.labels
        .map((label) => (typeof label === "string" ? label : label?.name))
        .map((name) => String(name || "").trim())
        .filter((name) => name && name.toLowerCase() !== "blog")
    : [];

  return {
    id: `issue-${issue.number}`,
    number: issue.number,
    title: String(issue.title || "").trim(),
    url: issue.html_url || "",
    author: issue.user?.login || OWNER_LOGIN,
    publishedAt: issue.created_at,
    updatedAt: issue.updated_at || issue.created_at,
    tags: labels,
    summary: summarize(content),
    summaryEn: contentEn ? summarize(contentEn) : "",
    content,
    contentEn
  };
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

async function fetchJson(url, accept = "application/json") {
  const response = await fetch(url, { headers: { Accept: accept }, cache: "no-store" });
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

  const sources = [
    { url: localApi, accept: "application/json" },
    { url: GITHUB_BLOG_ISSUES_API, accept: "application/vnd.github+json" },
    { url: staticApi, accept: "application/json" }
  ];

  for (const source of sources) {
    try {
      const payload = await fetchJson(source.url, source.accept);
      const rawItems = Array.isArray(payload) ? payload : payload?.posts;
      if (Array.isArray(rawItems)) {
        const posts = rawItems.map(normalizeBlogIssue).filter(Boolean);
        if (posts.length > 0) {
          return posts.sort((left, right) =>
            new Date(right.publishedAt || 0).getTime() - new Date(left.publishedAt || 0).getTime()
          );
        }
      }
    } catch (error) {
      console.info(`Blog source unavailable: ${source.url}`, error.message);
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
  author.textContent = localized.number
    ? `${localized.author || OWNER_LOGIN} #${localized.number}`
    : (localized.author || OWNER_LOGIN);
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
