# Reproduction: `UnknownAction: Cannot parse action at /api/auth/_log`

Minimal reproduction for a bug in `next-auth@5.0.0-beta.31` / `@auth/core@0.41.2`.

## Environment

| Package | Version |
|---|---|
| `next` | `14.2.35` |
| `next-auth` | `5.0.0-beta.31` |
| `@auth/core` | `0.41.2` (bundled with above) |
| Node | `22.x` |

## The error

```
[auth][error] UnknownAction: Cannot parse action at /api/auth/_log.
Read more at https://errors.authjs.dev#unknownaction
    at parseActionAndProviderId (node_modules/@auth/core/lib/utils/web.js)
```

## Root cause

`@auth/core@0.41.2` (`node_modules/@auth/core/lib/utils/actions.js`) defines this
exhaustive list of valid actions:

```js
const actions = [
  "providers", "session", "csrf", "signin", "signout",
  "callback", "verify-request", "error", "webauthn-options",
]
```

`_log` is absent. When `debug: true` is set in the `NextAuth` config, Auth.js's
client-side logger POSTs messages to `/api/auth/_log`. The `[...nextauth]` catch-all
route passes the request to the auth handler which throws `UnknownAction` because
`_log` is not a recognized action.

## Steps to reproduce

```bash
git clone <this-repo>
cd next-auth-parse-action-log-error
npm install
cp .env.local.example .env.local   # fill in AUTH_SECRET with any random string
npm run build
npm start
```

In a second terminal:

```bash
curl -X POST http://localhost:3000/api/auth/_log \
  -H "Content-Type: application/json" \
  -d '{"level":"error","message":"test"}'
```

**Expected:** `200 OK`, log handled server-side  
**Actual:** HTTP `400` and the following in server stdout:

```
[auth][error] UnknownAction: Cannot parse action at /api/auth/_log.
Read more at https://errors.authjs.dev#unknownaction
    at .../.next/server/chunks/214.js ...
    at .../node_modules/next/dist/compiled/next-server/app-route.runtime.prod.js ...
```

## Docker (standalone build)

```bash
npm run docker:build
npm run docker:run
# then run the curl above against port 3000
```
