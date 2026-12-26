const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const zh = document.documentElement.lang === "zh-CN";
const cards = all(".cards .card");
const categories = all("#categories button");
const groups = all("#groups button[data-parent]");
const search = find("#search");
const sourceFilter = find("#source");
const typeFilter = find("#type");
const tierFilter = find("#tier");
const filters = [sourceFilter, typeFilter, tierFilter];
const directory = find("#finder-window");
const dialog = find("dialog");
const language = new URL(find("#language").href);
const pageSize = 24;
const savedKey = "antigravity.saved";
const url = new URL(location.href);
const params = url.searchParams;
let category = params.get("category") || "";
let group = params.get("group") || "";
let page = Number(params.get("page")) || 1;
let view = params.get("view") === "list" ? "list" : "grid";
let saved = new Set();
let timer;

function notify(message) {
  const toast = find("#toast");
  (dialog.open ? dialog : document.body).append(toast);
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { toast.hidden = true; }, 2200);
}

function syncUrl(hash = "") {
  const state = {
    q: search.value.trim(), category, group, source: sourceFilter.value,
    type: typeFilter.value, tier: tierFilter.value,
    page: page > 1 ? page : "", view: view === "list" ? view : "",
  };
  for (const [key, value] of Object.entries(state)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  url.hash = hash;
  language.search = url.search;
  language.hash = hash;
  find("#language").href = language.href;
  if (url.href !== location.href) history.replaceState(null, "", url);
}

function paginate(total) {
  const pages = find(".pages");
  pages.replaceChildren();
  if (total < 2) return;
  for (let number = 0; number <= total + 1; number++) {
    if (number > 1 && number < total && Math.abs(number - page) > 1) {
      if (number === 2 || number === total - 1) pages.append("…");
      continue;
    }
    const button = document.createElement("button");
    const previous = number === 0;
    const next = number === total + 1;
    button.textContent = previous ? "←" : next ? "→" : number;
    if (previous) button.ariaLabel = zh ? "上一页" : "Previous page";
    if (next) button.ariaLabel = zh ? "下一页" : "Next page";
    button.disabled = (previous && page === 1) || (next && page === total);
    if (number === page) button.setAttribute("aria-current", "page");
    button.onclick = () => {
      page = previous ? page - 1 : next ? page + 1 : number;
      render();
      directory.scrollIntoView();
      find("[aria-current=page]").focus({preventScroll: true});
    };
    pages.append(button);
  }
}

function renderGroups(total, counts) {
  const menu = find("#groups");
  menu.hidden = !groups.some(button => button.dataset.parent === category);
  if (menu.hidden) return;
  const allGroups = menu.querySelector('[data-group=""]');
  allGroups.setAttribute("aria-pressed", !group);
  allGroups.querySelector("small").textContent = total || 0;
  for (const button of groups) {
    button.hidden = button.dataset.parent !== category;
    if (button.hidden) continue;
    const key = button.dataset.group;
    button.setAttribute("aria-pressed", key === group);
    button.querySelector("small").textContent = counts[key] || 0;
  }
}

function render() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  const matches = [];
  const counts = {"": 0, saved: 0, featured: 0};
  const groupCounts = {};
  for (const card of cards) {
    const data = card.dataset;
    const isSaved = saved.has(data.key);
    card.querySelector(".save").setAttribute("aria-pressed", isSaved);
    if (sourceFilter.value && data.source !== sourceFilter.value) continue;
    if (tierFilter.value && data.tier !== tierFilter.value) continue;
    if (typeFilter.value && !data.types.split(" ").includes(typeFilter.value)) continue;
    if (!terms.every(term => data.search.includes(term))) continue;
    counts[""]++;
    counts[data.category] = (counts[data.category] || 0) + 1;
    if (isSaved) counts.saved++;
    if (card.hasAttribute("data-featured")) counts.featured++;
    if (category === data.category) {
      groupCounts[data.group] = (groupCounts[data.group] || 0) + 1;
      if (!group || group === data.group) matches.push(card);
    } else if (!category || (category === "saved" && isSaved)
        || (category === "featured" && card.hasAttribute("data-featured"))) {
      matches.push(card);
    }
  }
  const total = Math.ceil(matches.length / pageSize);
  page = Math.max(1, Math.min(Math.trunc(page), total));
  const visible = new Set(matches.slice((page - 1) * pageSize, page * pageSize));
  for (const card of cards) card.hidden = !visible.has(card);
  for (const button of categories) {
    const key = button.dataset.category;
    button.setAttribute("aria-pressed", key === category);
    button.querySelector("small").textContent = counts[key] || 0;
    if (key === category) {
      const label = button.querySelector("span").textContent;
      const isSearch = !category && search.value.trim();
      find("#heading").textContent = isSearch ? (zh ? "搜索结果" : "Search results") : label;
      find(".mobile-categories span").textContent = label;
    }
  }
  renderGroups(counts[category], groupCounts);
  for (const select of filters) {
    select.parentElement.dataset.label = select.selectedOptions[0].text;
  }
  find("#count").textContent = matches.length;
  find(".mobile-categories small").textContent = matches.length;
  find(".heading-row .reset").hidden = !(search.value || sourceFilter.value || typeFilter.value || tierFilter.value);
  find("#empty").hidden = matches.length > 0;
  const emptySaved = category === "saved" && !saved.size;
  find("#empty h3").textContent = emptySaved ? (zh ? "收藏夹还是空的" : "No saved plugins yet")
    : (zh ? "没有匹配的插件" : "No matching plugins");
  find("#empty p").textContent = emptySaved ? (zh ? "点击卡片右上角的书签即可收藏。" : "Use the bookmark on a card to save it here.")
    : (zh ? "换个关键词或清空筛选后再试。" : "Try another keyword or clear the filters.");
  find(".cards").dataset.view = view;
  find(".cards").classList.toggle("in-group", Boolean(group));
  for (const button of all("button[data-view]")) button.setAttribute("aria-pressed", button.dataset.view === view);
  paginate(total);
  syncUrl();
}

function filter() {
  page = 1;
  render();
  if (directory.getBoundingClientRect().top < 0) directory.scrollIntoView();
}

function openDialog(source) {
  const content = source.cloneNode(true);
  content.hidden = false;
  content.removeAttribute("id");
  content.querySelector("h2, h3").id = "dialog-title";
  if (content.matches(".card")) {
    content.querySelector(".details").replaceWith(content.querySelector(".details").textContent);
    content.querySelector(".save").remove();
  }
  dialog.querySelector(".body").replaceChildren(content);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  syncUrl(source.id);
}

function toggleBookmark(card) {
  const key = card.dataset.key;
  if (saved.has(key)) saved.delete(key);
  else saved.add(key);
  try {
    localStorage.setItem(savedKey, JSON.stringify([...saved]));
    notify(saved.has(key) ? (zh ? "已收藏到本浏览器" : "Saved in this browser") : (zh ? "已取消收藏" : "Bookmark removed"));
  } catch {
    notify(zh ? "浏览器未允许存储，仅本次有效" : "Storage unavailable. Saved for this session only.");
  }
  render();
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify(zh ? "已复制" : "Copied to clipboard");
  } catch {
    window.prompt(zh ? "请手动复制" : "Copy this text", text);
  }
}

for (const button of all("button[aria-controls]")) {
  button.onclick = () => {
    const expand = button.getAttribute("aria-expanded") !== "true";
    collapseMenus();
    button.setAttribute("aria-expanded", expand);
    if (expand && button.matches(".menu")) find("#links a").focus({preventScroll: true});
  };
}

function collapseMenus() {
  for (const button of all("[aria-expanded=true]")) button.setAttribute("aria-expanded", "false");
}

document.addEventListener("click", event => {
  if (!event.target.closest("[aria-controls]")) collapseMenus();
  if (event.target === dialog || event.target.closest(".close")) dialog.close();
  const button = event.target.closest("button");
  if (button?.matches(".copy")) return copy(button.dataset.copy);
  if (button?.matches(".save")) return toggleBookmark(button.closest(".card"));
  if (button?.matches(".reset")) {
    search.value = sourceFilter.value = typeFilter.value = tierFilter.value = "";
    category = group = "";
    return filter();
  }
  if (button?.matches("[data-category]")) {
    category = button.dataset.category;
    group = "";
    return filter();
  }
  if (button?.matches("[data-group]")) {
    group = button.dataset.group;
    return filter();
  }
  if (button?.matches(".topic")) {
    const data = button.closest(".card").dataset;
    category = data.category;
    group = data.group;
    return filter();
  }
  if (button?.matches("[data-view]")) {
    view = button.dataset.view;
    return render();
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest("a");
  const guide = link && document.getElementById(link.hash.slice(1));
  if (guide?.matches(".guide")) {
    event.preventDefault();
    return openDialog(guide);
  }
  const card = event.target.closest(".cards .card");
  if (card && (!link || link.matches(".details")) && !window.getSelection().toString()) {
    event.preventDefault();
    openDialog(card);
  }
});

dialog.onclose = () => syncUrl();
search.oninput = sourceFilter.onchange = typeFilter.onchange = tierFilter.onchange = filter;
document.addEventListener("keydown", event => {
  if (dialog.open) return;
  if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")
      || (event.key === "/" && event.target !== search)) {
    event.preventDefault();
    search.focus();
    search.select();
  }
  if (event.key === "Escape") {
    find("button[aria-expanded=true]")?.focus();
    collapseMenus();
  }
});

try {
  saved = new Set(JSON.parse(localStorage.getItem(savedKey) || "[]"));
} catch {
  saved = new Set();
}
search.value = params.get("q") || "";
if (!navigator.platform.startsWith("Mac")) find(".search kbd").textContent = "Ctrl K";
if (!zh && window.innerWidth <= 355) search.placeholder = "Search plugins or tags…";
for (const select of filters) {
  select.value = params.get(select.id) || "";
  if (select.selectedIndex < 0) select.selectedIndex = 0;
}
let hash = location.hash.slice(1);
try {
  hash = decodeURIComponent(hash);
} catch {
  hash = "";
}
const anchor = document.getElementById(location.hash.slice(1)) || document.getElementById(hash);
const categoryLinks = JSON.parse(find("#category-links").textContent);
const section = Object.hasOwn(categoryLinks, hash);
if (section) [category, group = ""] = categoryLinks[hash];
if (hash === "spotlight-window") category = "featured";
// Old links used Marketplace as both a category and a plugin type.
if (params.get("type") === "marketplace" || category === "marketplace") sourceFilter.value = "marketplace";
if (category === "community") {
  category = "research";
  group = "community-guides";
}
if (!categories.some(button => button.dataset.category === category)) category = "";
if (!groups.some(button => button.dataset.parent === category && button.dataset.group === group)) group = "";
document.documentElement.classList.add("ready");
render();
if (anchor?.matches(".guide, .card")) openDialog(anchor);
else if (section || hash === "finder-window" || hash === "spotlight-window") directory.scrollIntoView();
