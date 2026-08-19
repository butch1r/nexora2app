NEXORA 2.0 — OFFICIAL WEBSITE

Статический product-site для Nexora 2.0.

Структура:
- index.html — основная страница
- styles.css — весь визуальный стиль и анимации
- app.js — интерактивы, intro, темы, demo, download animation
- terms.html — пользовательское соглашение
- assets/ — локальные ресурсы
- downloads/ — установщик Nexora

Установщик:
Положите настоящий файл в:
  downloads/Nexora-Setup.exe

Кнопка «Скачать Nexora» использует относительный путь:
  downloads/Nexora-Setup.exe

Важно: сайт не содержит и не генерирует поддельный EXE.

Запуск:
Просто откройте index.html или опубликуйте папку на GitHub Pages.

GitHub Pages:
1. Создайте репозиторий.
2. Загрузите содержимое папки nexora-website.
3. Settings → Pages.
4. Выберите branch main и root (/).
5. Сохраните и откройте выданный GitHub Pages URL.

Повторить стартовую анимацию можно через:
  index.html?intro=1

Стартовая intro-анимация проигрывается при каждом полном заходе/перезагрузке страницы. Язык хранится отдельно в localStorage.

DESIGN / INTERACTION MAP
------------------------
The homepage is a static product presentation designed for GitHub Pages.
The visual language intentionally mirrors the Nexora desktop application:
dark workspace, blue accents, glass surfaces, project cards, right-side detail
panel and animated motion.

The home page contains a first-visit intro, an animated product preview,
feature storytelling, project categories, personalization demo, statistics,
search demo, launch animation, FAQ, terms link, download area and footer.

LOCAL ASSETS
------------
assets/nexora-mark.svg       - brand mark for the product.
assets/explorer-scene.svg    - visual reference used by the product story.
assets/nexora-ui.svg         - large mockup of the actual Nexora workspace.
assets/theme-preview.svg     - theme showcase visual.

DOWNLOAD
--------
Place the real Windows installer at:
    downloads/Nexora-Setup.exe

The site intentionally does not invent or embed a fake installer.

LANGUAGES
---------
The page supports Russian and English through the language switcher.
The selected language is stored locally in the browser.

PUBLISHING
----------
Upload the complete folder to a GitHub repository and enable GitHub Pages
for the root of the repository. No backend, Node runtime or local server is
required after publication.


Обновления текущей версии:
- стартовая particle-анимация N → EXORA → сборка рабочего пространства;
- пресеты интерфейса Nexora управляют видимостью панелей и блоков mockup;
- fullscreen-кинофинал скачивания удалён;
- download progress остаётся внутри блока скачивания.
