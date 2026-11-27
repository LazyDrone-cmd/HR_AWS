# HR-застосунок

React + Vite + React Bootstrap + Back4App (Parse).

## Локальний запуск

1. Встановіть Node.js LTS.
2. Створіть файл `.env` на основі `.env.example`.
3. Заповніть значеннями Back4App:
   - `VITE_PARSE_APP_ID`
   - `VITE_PARSE_JS_KEY`
   - `VITE_PARSE_SERVER_URL` (зазвичай `https://parseapi.back4app.com/`)
4. Виконайте:

```bash
npm install
npm run dev
```

Перевірка production-збірки:

```bash
npm run build
npm run preview
```

## Схема Back4App

У Database Browser створіть/перевірте класи та поля:

### Department
| Поле | Тип | Required |
|---|---|---|
| Name | String | Так |
| Description | String | Ні |

### Employee
| Поле | Тип | Required |
|---|---|---|
| FirstName | String | Так |
| LastName | String | Так |
| Position | String | Так |
| Email | String | Так |
| Phone | String | Так |
| HireDate | Date | Так |
| Department | Pointer → Department | Так |
| Salary | Number | Так |
| Status | String | Так |

Допустимі значення `Status` у застосунку: `Працює`, `Відпустка`, `Звільнений`.
Переконайтеся, що Pointer називається саме `Department`, а цільовий клас — `Department`.

## GitHub та секрети

- `.env` і всі `.env.*` файли ігноруються Git.
- `.env.example` містить лише шаблонні значення.
- Не додавайте реальний `.env` до репозиторію.
- Якщо реальний ключ уже потрапив у публічний Git-репозиторій, замініть його в Back4App.

## AWS Amplify Hosting

У Amplify під'єднайте GitHub-репозиторій. Build settings беруться з `amplify.yml`.
Додайте ті самі три змінні серед Environment variables у налаштуваннях Amplify.
Після цього запустіть новий deployment.

## Важливо про безпеку

Parse App ID та JavaScript key у Vite-клієнті доступні браузеру. Не використовуйте їх як секрети доступу до адміністративних даних. Налаштуйте Class-Level Permissions / ACL у Back4App так, щоб анонімні користувачі не могли читати чи змінювати HR-дані. Для production бажано обмежити реєстрацію нових користувачів і дозволити доступ лише авторизованим працівникам.
