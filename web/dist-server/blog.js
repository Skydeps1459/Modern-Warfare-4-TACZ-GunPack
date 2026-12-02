import {
  formatBlogDate,
  loadBlogPosts,
  localizeBlogPost,
  renderBlogMarkdown
} from "./blog-data.js?v=20261203-1";
import { siteBaseUrl, uiText } from "./i18n.js?v=20261101-1";

const list = document.querySelector("#blog-post-list");
const count = document.querySelector("#blog-post-count");
const AUTO_REFRESH_MS = 5 * 60 * 1000;

function createBlogEntry(post) {
  const localized = localizeBlogPost(post);
  const article = document.createElement("article");
  article.className = "release-entry blog-entry";
  article.id = localized.id;

  const header = document.createElement("header");
  header.className = "release-entry-header";

  const copy = document.createElement("div");
  const author = document.createElement("span");
  author.className = "update-version";
  author.textContent = localized.author || "Skydeps1459";
  const heading = document.createElement("h2");
  heading.textContent = localized.title;
  const time = document.createElement("time");
  time.dateTime = localized.publishedAt || "";
  time.textContent = formatBlogDate(localized.publishedAt);
  copy.append(author, heading, time);

  const actions = document.createElement("div");
  actions.className = "release-actions";
  if (localized.url) {
    const issueLink = document.createElement("a");
    issueLink.className = "button button-outline";
    issueLink.href = localized.url;
    issueLink.rel = "noreferrer";
    issueLink.target = "_blank";
    issueLink.textContent = uiText("GitHub Issue ↗", "GitHub Issue ↗");
    actions.append(issueLink);
  }
  header.append(copy, actions);

  if (localized.tags.length > 0) {
    const tags = document.createElement("div");
    tags.className = "blog-tags";
    for (const label of localized.tags) {
      const chip = document.createElement("span");
      chip.className = "blog-tag";
      chip.textContent = label;
      tags.append(chip);
    }
    copy.append(tags);
  }

  const facts = document.createElement("div");
  facts.className = "release-facts";
  facts.textContent = localized.updatedAt && localized.updatedAt !== localized.publishedAt
    ? uiText(
        `发布于 ${formatBlogDate(localized.publishedAt)} · 更新于 ${formatBlogDate(localized.updatedAt)}`,
        `Published ${formatBlogDate(localized.publishedAt)} · Updated ${formatBlogDate(localized.updatedAt)}`
      )
    : uiText(
        `作者个人博客 · ${localized.author || "Skydeps1459"}`,
        `Author personal blog · ${localized.author || "Skydeps1459"}`
      );

  const body = document.createElement("div");
  body.className = "release-notes blog-content";
  renderBlogMarkdown(localized.content, body);

  article.append(header, facts, body);
  return article;
}

function scrollToCurrentHash() {
  const encodedId = window.location.hash.slice(1);
  if (!encodedId) return;
  let targetId = encodedId;
  try {
    targetId = decodeURIComponent(encodedId);
  } catch {
    // Keep raw fragment
  }
  document.getElementById(targetId)?.scrollIntoView({ block: "start" });
}

async function renderBlog() {
  try {
    const posts = await loadBlogPosts(siteBaseUrl());
    count.textContent = uiText(
      `${posts.length} 篇文章`,
      `${posts.length} posts`
    );
    list.replaceChildren();

    if (posts.length === 0) {
      const empty = document.createElement("div");
      empty.className = "log-empty";
      empty.textContent = uiText(
        "作者暂未发布博客文章。",
        "No blog posts have been published yet."
      );
      list.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    posts.forEach((post) => fragment.append(createBlogEntry(post)));
    list.append(fragment);
    scrollToCurrentHash();
  } catch (error) {
    count.textContent = uiText("读取失败", "Load failed");
    list.replaceChildren();
    const empty = document.createElement("div");
    empty.className = "log-empty";
    empty.textContent = uiText(
      `无法读取作者博客：${error.message}`,
      `Unable to load blog posts: ${error.message}`
    );
    list.append(empty);
  }
}

renderBlog();
window.addEventListener("hashchange", scrollToCurrentHash);
setInterval(() => {
  if (document.visibilityState === "visible") renderBlog();
}, AUTO_REFRESH_MS);
