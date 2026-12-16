# Temperature Converter

Convert a temperature between Celsius, Fahrenheit, Kelvin and Rankine. It shows the answer and the formula used.

Originally the first assignment for WMU's MEAN stack class (2018). It's a small Express app with server-rendered
EJS views: the form posts to the server, which validates it, converts the temperature, keeps the result in the
session and redirects back to the form (Post/Redirect/Get). There's no database.

Live demo: https://tempconverter.barnesbrothers.net

The original 2018 code (Express 4, Bootstrap 4) is on the `legacy-express4` branch.

## Run it

With Node 26 or newer:

```bash
npm install
npm run dev        # http://localhost:3000, restarts when files change
npm test
```

With Docker:

```bash
cp .env.example .env              # then set SESSION_SECRET (openssl rand -hex 32)
docker compose up -d --build      # http://127.0.0.1:8019
docker compose run --rm test      # the test suite
```

## Layout

| Path | What it is |
|---|---|
| `server.js` | Starts the app (`PORT`, default 3000). |
| `config/express.js` | Express setup: logging, form parsing, sessions, views, static files. |
| `config/env/` | Settings per `NODE_ENV`. Production needs `SESSION_SECRET`. |
| `app/routes/` | `GET /` shows the form, `POST /` converts, `GET /healthz` for the Docker health check. |
| `app/controllers/` | Validation and the twelve conversions. |
| `app/views/index.ejs` | The page (Bootstrap 5.3; follows the browser's light/dark setting). |
| `test/` | Tests for every conversion and for the form over HTTP (`node --test`). |

## 2026 update

- Node 26 LTS, Express 5, EJS 7, Bootstrap 5.3 with dark mode; body-parser, method-override and the
  never-installed `handlebars` import removed (the app no longer started).
- Fixed conversions that added text instead of numbers (`20 + 273.15` gave `20273.15`): Celsius to Kelvin and
  Rankine, Fahrenheit to Kelvin and Rankine. Fixed Rankine to Celsius (operator precedence), the Kelvin to
  Fahrenheit formula text, "Kelvin" written as "K" instead of "°K", and the spelling of Fahrenheit.
- Input that isn't a number is reported instead of giving `NaN`.
- Tests, a Dockerfile and a Compose file.
