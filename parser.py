import csv
import json
import requests
from bs4 import BeautifulSoup

URL = "https://habr.com/ru/news/"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}
CSV_FILE = "it_news.csv"
JSON_FILE = "news.json"

def get_html(url):
    """Получение HTML-кода страницы"""
    response = requests.get(url, headers=HEADERS, timeout=10)
    response.raise_for_status()
    return response.text

def parse_news(html):
    """Извлечение заголовков, дат и ссылок на новости"""
    soup = BeautifulSoup(html, "html.parser")
    articles = soup.find_all("article", class_="tm-articles-list__item")
    news_data = []

    for article in articles:
        title_tag = article.find("a", class_="tm-title__link")
        if not title_tag:
            continue
        title = title_tag.get_text(strip=True)
        link = "https://habr.com" + title_tag["href"]

        time_tag = article.find("time")
        pub_date = time_tag["title"] if time_tag and time_tag.has_attr("title") else "Не указана"

        news_data.append({
            "title": title,
            "date": pub_date,
            "link": link
        })

    return news_data

def save_to_csv(data, filename):
    """Сохранение собранных данных в CSV-файл"""
    with open(filename, mode="w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=["title", "date", "link"], delimiter=";")
        writer.writeheader()
        writer.writerows(data)
    print(f"Успешно сохранено {len(data)} новостей в {filename}")

def save_to_json(data, filename):
    """Дублирование в JSON для веб-интерфейса"""
    with open(filename, mode="w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=2)

def main():
    all_news = []
    for page in range(1, 4):
        page_url = f"{URL}page{page}/" if page > 1 else URL
        print(f"Парсинг страницы {page}: {page_url}")
        html = get_html(page_url)
        all_news.extend(parse_news(html))

    save_to_csv(all_news, CSV_FILE)
    save_to_json(all_news, JSON_FILE)

if __name__ == "__main__":
    main()
