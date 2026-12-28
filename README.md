# Magic Pet Island v0.1.0
Мобильная Telegram Mini App на русском языке. Самостоятельный проект, не связан с Last Shelter 2077.

## 1. Быстрый запуск на Windows без Telegram и Supabase
1. Распакуйте архив, например в C:\MagicPetIsland.
2. Откройте PowerShell в папке, где находятся docs, supabase и package.json.
3. Выполните:

```powershell
python -m http.server 8080 --directory docs
```

4. Откройте http://localhost:8080 в браузере. Не открывайте index.html двойным кликом: браузер может блокировать ES-модули.
5. Проверьте: 100 монет, Луми, кормление (−10 монет, +10 XP, +25 сытости), сбор (+20 монет, каждые 30 секунд), коллекцию, открытие Нуби (60 монет), перезагрузку.
6. Для остановки сервера нажмите Ctrl+C.

Локальный режим сохраняет прогресс в localStorage на текущем устройстве/домене. Удаление данных сайта удалит демо-прогресс. Он не переносится в облако и не подходит для реальной экономики. В браузере без Telegram доступен только локальный режим. Внешняя библиотека Telegram загружается с telegram.org; сама игра не зависит от неё в демо.

## 2. Публикация фронтенда в GitHub Pages
Создайте НОВЫЙ репозиторий magic-pet-island на https://github.com/new. Не используйте last-shelter-2077. Если хотите бесплатный GitHub Pages, выберите публичный репозиторий; не размещайте секреты.
Загрузите содержимое папки архива (docs/, supabase/, tests/, package.json, README.md и .gitignore) в корень репозитория, а не сам ZIP и не дополнительную папку MagicPetIsland-v0.1.0.
Удобно через Git CLI (пустой репозиторий):
```powershell
git init -b main
git add .
git commit -m "Magic Pet Island v0.1.0"
git remote add origin https://github.com/ВАШ_ЛОГИН/magic-pet-island.git
git push -u origin main
```
Или загрузите файлы через GitHub → Add file → Upload files с сохранением структуры папок.
В Settings → Pages выберите Deploy from a branch → main → /docs → Save.
Дождитесь успешной публикации и скопируйте точный URL из Pages. Обычно:
https://ВАШ_ЛОГИН.github.io/magic-pet-island/
Откройте адрес в браузере. Если будет 404, проверьте успешность Actions, папку /docs, наличие docs/index.html и завершающий слэш. Не используйте URL самого репозитория для Mini App.

## 3. Новый Telegram-бот (локальная игра в Telegram)
1. В Telegram откройте @BotFather → /newbot.
2. Задайте название Magic Pet Island и свободное имя, например MagicPetIslandGameBot (проверить доступность).
3. Сохраните токен отдельно в защищённом месте. Никому не отправляйте токен и не коммитьте его.
4. В @BotFather отправьте /setmenubutton, выберите нового бота, задайте HTTPS-адрес GitHub Pages и текст «Играть».
5. Откройте бота и кнопку «Играть». При пустом apiUrl игра запускается в локальной демо-версии, в том числе внутри Telegram. Проверяйте на телефоне.

## 4. Отдельный Supabase (облачное сохранение)
Не запускайте миграцию и не меняйте функции в проекте Last Shelter 2077.
1. На https://supabase.com/dashboard создайте НОВЫЙ проект magic-pet-island. Запишите его Project Reference, дождитесь готовности.
2. SQL Editor → New query. Вставьте полный текст файла supabase/migrations/202612280001_magic_pet.sql и нажмите Run. Проверьте наличие magic_pet_players в Table Editor. RLS включён, доступ клиентским ролям запрещён.
3. Установите Supabase CLI по официальной инструкции https://supabase.com/docs/guides/local-development/cli/getting-started (на Windows удобно использовать Scoop либо npx supabase с Node 20+).
4. В PowerShell из корня архива выполните:
```powershell
npx supabase login
npx supabase link --project-ref НОВЫЙ_PROJECT_REF
npx supabase functions deploy pet-api --no-verify-jwt
```
Перед деплоем проверьте, что указан именно НОВЫЙ reference. Команда включает файлы _shared; не копируйте только index.ts в веб-редактор. Отключение JWT относится только к pet-api: функция вместо этого проверяет подпись Telegram.
5. В новом проекте Edge Functions → Secrets добавьте BOT_TOKEN = токен НОВОГО бота. Не публикуйте его в GitHub и переписке. SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY предоставляются средой Edge Functions; проверьте наличие системных переменных, не переносите их в браузер.
6. Откройте Edge Functions → pet-api и скопируйте точный URL. Формат: https://НОВЫЙ_PROJECT_REF.supabase.co/functions/v1/pet-api
7. В GitHub откройте docs/config.js и измените значение apiUrl:
```js
window.MAGIC_PET_CONFIG = { apiUrl: 'https://НОВЫЙ_PROJECT_REF.supabase.co/functions/v1/pet-api' };
```
Замените НОВЫЙ_PROJECT_REF реальным значением. Сохраните commit, дождитесь обновления GitHub Pages.
8. Закройте и заново откройте Mini App из меню Telegram. Должна появиться подпись «Облачное сохранение». Новый аккаунт получает новый сейв (100 монет). Сохранение демо не импортируется.
9. Покормите Луми, закройте игру, откройте снова. Проверьте, что баланс, сытость и XP сохранились. В Table Editor должен появиться один игрок с telegram_id, state и revision. При работе со вторым аккаунтом должен появиться независимый игрок.
10. Откройте Pages URL в обычном браузере: облачный режим должен потребовать запуск через Telegram. Это нормальная защита.

### Диагностика
- 404: сравните URL Pages, точный путь функции /functions/v1/pet-api, наличие функции в новом Supabase.
- 401: запустите игру кнопкой в Telegram заново; проверьте токен именно нового бота и verify_jwt=false. Не отключайте проверку HMAC в коде.
- 503: не настроен токен или системные переменные.
- 500: проверьте наличие таблицы и логи функции, не публикуйте секреты.
- 409: параллельное действие/повтор запроса; клиент загружает актуальное состояние, повторите действие.
- В облачном режиме при сбое серверного запроса игра не переключается в локальный режим скрыто.
- Отключить облако для отдельного демо можно только явным изменением apiUrl на пустую строку. Облачное состояние при этом не удаляется.

## 5. Архитектура
- docs/: статический frontend, адаптивная верстка, Telegram SDK, assets WebP, локальный адаптер и облачный адаптер.
- docs/game.mjs: чистые правила игры; зеркальная копия в supabase/functions/_shared/game.mjs. При изменении правил обновляйте обе копии, тест сравнивает их.
- supabase/functions/pet-api/index.ts: Edge Function; валидирует действие, Telegram initData (HMAC SHA-256, срок 24 часа); определяет игрока по подписанному ID; не принимает монеты/XP от клиента; сохранение с optimistic locking revision.
- supabase/migrations/: таблица и RLS. Сервер использует service role только на сервере.
- tests/: автоматические тесты и дополнительный браузерный тест.

## 6. Игровой баланс (стартовые значения, можно изменить)
100 монет на старте. Луми бесплатный; Нуби 60, Моти 90, Флори 120, Солли 160. Сад +20 каждые 30 секунд. Кормление −10 монет, +25 сытости (до 100), +10 XP. Уровень каждые 50 XP. Сытость снижается на 1 за минуту, питомцы не погибают и не теряют опыт. Нет платного ускорения, случайных платных призов или обязательного доната.

## 7. Telegram Stars — будущая версия, платежи НЕ активны
В текущей версии есть экран лавки, но купить реальные товары невозможно. План:
- отдельный серверный каталог косметических товаров с фиксированными ценами XTR и без случайных наград;
- серверная выдача invoice через Bot API, Telegram openInvoice;
- проверка pre_checkout_query; выдача только после verified successful_payment, а не по событию закрытия invoice;
- таблицы orders и inventory, уникальный telegram_payment_charge_id, атомарная выдача и идемпотентность, возвраты через refundStarPayment, поддержка /paysupport;
- секрет webhook, проверка входящих событий, аудит, лимиты, правила возврата, возрастные ограничения и согласие родителей там, где это требуется; проверка требований Telegram до запуска.
- игровой прогресс не должен зависеть от платных покупок.

## 8. Тесты
Node.js 24+:
```powershell
npm test
```
Результат при упаковке: 16 из 16 успешно. Проверены экономика, уровни, валидация, аутентификация, API с имитацией REST и интерфейсная логика с имитацией DOM.
Реальный браузерный тест включён, но в среде сборки Chromium не стартовал (нет исполняемого файла). На Windows:
```powershell
npm install --no-save playwright
npx playwright install chromium
node tests/browser-smoke.cjs
```
Этот тест запускает локальный сервер: проверяет мобильный интерфейс, все изображения, кормление, коллекцию, сбор монет, сохранение после перезагрузки, лавку и отсутствие горизонтальной прокрутки при ширине 320/390/768. Telegram SDK имитируется.
Облачное развертывание в реальном Supabase, Telegram на телефоне и визуальный тест браузера остаются обязательными перед релизом. До публичного релиза также нужны ограничения частоты запросов, мониторинг, политика приватности, процедуры удаления аккаунта и проверка нагрузок.

## 9. Официальная документация
Telegram Mini Apps: https://core.telegram.org/bots/webapps
GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
Supabase Function config: https://supabase.com/docs/guides/functions/function-configuration
Telegram Stars: https://core.telegram.org/bots/payments-stars
