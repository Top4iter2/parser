const RSS_ENDPOINT = "https://api.rss2json.com/v1/api.json?rss_url=https://habr.com/ru/rss/news/?fl=ru";

const newsListEl = document.getElementById("newsList");
const counterEl = document.getElementById("counter");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");
const downloadCsvBtn = document.getElementById("downloadCsvBtn");

let allNews = [];

async function fetchNews() {
  counterEl.textContent = "Сбор новостей...";
  newsListEl.innerHTML = "";
  downloadCsvBtn.disabled = true;

  try {
    const response = await fetch(RSS_ENDPOINT);
    if (!response.ok) throw new Error("Ошибка сети");
    const data = await response.json();

    allNews = data.items.map(item => ({
      title: item.title,
      date: item.pubDate,
      link: item.link
    }));
  } catch (error) {
    // Резервная загрузка из локального news.json, созданного Python-скриптом
    try {
      const localRes = await fetch("news.json");
      allNews = await localRes.json();
    } catch (e) {
      counterEl.textContent = "Не удалось загрузить новости. Запустите parser.py или проверьте сеть.";
      return;
    }
  }

  renderNews(allNews);
  downloadCsvBtn.disabled = allNews.length === 0;
}

function renderNews(items) {
  counterEl.textContent = `Найдено новостей: ${items.length}`;
  if (items.length === 0) {
    newsListEl.innerHTML = `<p style="color: var(--text-muted);">По вашему запросу ничего не найдено.</p>`;
    return;
  }

  newsListEl.innerHTML = items.map(news => `
    <article class="news-card">
      <span class="news-card__date">${news.date}</span>
      <a href="${news.link}" target="_blank" rel="noopener" class="news-card__title">${news.title}</a>
      <a href="${news.link}" target="_blank" rel="noopener" class="news-card__link">${news.link}</a>
    </article>
  `).join("");
}

function exportToCsv() {
  const header = "title;date;link\n";
  const rows = allNews.map(n => 
    `"${n.title.replace(/"/g, '""')}";"${n.date}";"${n.link}"`
  ).join("\n");

  const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "it_news.csv";
  a.click();
  URL.revokeObjectURL(url);
}

searchInput.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase().trim();
  const filtered = allNews.filter(n => n.title.toLowerCase().includes(query));
  renderNews(filtered);
});

refreshBtn.addEventListener("click", fetchNews);
downloadCsvBtn.addEventListener("click", exportToCsv);

fetchNews();
