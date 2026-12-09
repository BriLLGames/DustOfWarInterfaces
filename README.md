# DustOfWarInterfaces

Демо-макеты интерфейсов военно-политической стратегии **Dust of War** (2D, в духе HoI IV / Age of History III).
Собраны по диздоку переработки симуляционного ядра; структура окон опирается на Unity-интерфейсы прошлого проекта
([BriLLGames/DustOfWar](https://github.com/BriLLGames/DustOfWar)): GameHUD, PlayerCountryUI, EconomyPanelUI, CityInfoUI,
CityBuildUI, DiplomacyUI, ArmyDivisionUI, CityRecruitUI, GeneralHireUI, StatisticsUI, GlobalNewsUI, PauseMenu, SaveMenuUI и др.

Чистый HTML + CSS + JS, без сборки и зависимостей. Карта — **world.png** (2304×1280) из этого репозитория.

## Как открыть

1. Склонируйте репозиторий.
2. Откройте **index.html** в браузере (двойной клик, работает и через file://).
3. Каталог ведёт на каждый экран сразу в нужном состоянии, например game.html#laws или game.html#city:kharkiv.

Если включить GitHub Pages (Settings → Pages → Deploy from branch → main), макеты откроются по ссылке.
Для приватного репозитория Pages доступен только на платных тарифах GitHub.

## Экраны

| Экран | Файл / адрес | Основа |
|---|---|---|
| Главное меню, профиль, друзья, мультиплеер, моды | menu.html | MenuMapScroller, ProfilePanelController |
| Выбор сценария и страны, экран загрузки | scenario.html, scenario.html#loading | ScenarioSelectUI, CountrySelectionUI, LoadingScreenUI |
| Игровой экран: карта, HUD, меню, проблемы, режимы карты | game.html | GameHUD, раздел 10 |
| Страна: обзор, правительство, фракции, население, статус | game.html#country | PlayerCountryUI, разделы 1–2, 5, 11, 16 |
| Экономика: бюджет, налоги, наука, долг/инфляция/курс, приоритеты | game.html#economy | EconomyPanelUI, разделы 2.4, 7.3, 8.3, 15 |
| Ресурсы (32) и торговля | game.html#resources | раздел 7 |
| Законы и декреты | game.html#laws | раздел 6 |
| Технологии (4 ветки × 9 эпох) | game.html#tech | раздел 8 |
| Город, строительство, дороги/ЖД | game.html#city:kharkiv, #build:kharkiv, #roads:kharkiv | CityInfoUI, CityBuildUI, разделы 1, 3 |
| Мобилизация и военная усталость | game.html#mobilization | раздел 9 |
| Армия, дивизия, найм, генералы | game.html#army, #division:d1, #recruit:kharkiv, #generals | ArmyDivisionUI, CityRecruitUI, GeneralHireUI, раздел 27 |
| Планирование удара, ядерная программа | game.html#strike, #nuclear | раздел 25 |
| Дипломатия, запросы, мир, чат с ИИ | game.html#diplomacy:pol, #requests, #peace:rus, #chat:pol | DiplomacyUI, раздел 14, 17.4 |
| События, выборы, конец игры | game.html#event:strike, #event_election, #gameover | раздел 22–24 |
| Новости, статистика, пауза, сохранения, настройки, консоль | game.html#news, #stats, #pause, #saves, #settings, #console | GlobalNewsUI, StatisticsUI, PauseMenu, SaveMenuUI, SettingsUI |

Почти у всех показателей есть **тултип-разбивка** «откуда взялось число» (раздел 20: стек модификаторов).

## Горячие клавиши (game.html)

| Клавиша | Действие |
|---|---|
| Пробел / 1–5 | Пауза / скорость времени |
| Q W E | Страна / Экономика / Ресурсы |
| L T | Законы / Технологии |
| M A D | Мобилизация / Армия / Дипломатия |
| P N S | Проблемы / Новости / Статистика |
| F1–F8 | Режимы карты |
| Esc | Закрыть окно / меню паузы |
| ~ | Консоль разработчика |

Карта: перетаскивание — панорама, колесо — зум, клик по городу или армии открывает окно.

## Структура

    index.html                 каталог всех интерфейсов
    menu.html                  главное меню
    scenario.html              выбор сценария/страны + загрузка
    game.html                  игровой экран
    world.png                  карта мира
    assets/css/dow.css         общий стиль (тёмная «штабная» тема)
    assets/js/data.js          демо-данные (страны, режимы, законы, технологии, ресурсы, юниты...)
    assets/js/ui.js            окна, вкладки, тултипы, тосты, модалки
    assets/js/map.js           карта: зум, панорама, города, армии, режимы, SVG-слои
    assets/js/game.js          HUD, время, горячие клавиши, маршрутизация по #hash
    assets/js/panels-*.js      окна по разделам (страна, экономика, политика, армия, дипломатия, город, прочее)

Данные демо: сценарий 2024, игрок — Украина (как в примере файла страны в диздоке, раздел 1.1).
Все числа иллюстративные и взяты из таблиц диздока.
