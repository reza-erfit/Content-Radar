# OpenClaw Integration Notes

Dashboard ini tidak hardcode OpenAI API. Dia memakai OpenAI-compatible endpoint dari OpenClaw.

## Required env

```env
OPENCLAW_BASE_URL=http://host.docker.internal:18789/v1
OPENCLAW_API_KEY=your-token
OPENCLAW_MODEL=openclaw/default
```

## Test dari host

```bash
curl http://127.0.0.1:18789/v1/models \
  -H "Authorization: Bearer $OPENCLAW_API_KEY"
```

## Test dari container app

```bash
docker compose exec app sh
apk add --no-cache curl
curl http://host.docker.internal:18789/v1/models \
  -H "Authorization: Bearer $OPENCLAW_API_KEY"
```

## Kalau Unauthorized

Cek:
- Token OpenClaw benar
- Header pakai `Authorization: Bearer TOKEN`
- `OPENCLAW_API_KEY` di `.env` tidak ada spasi/kutip aneh
- Gateway OpenClaw memang expose `/v1/chat/completions`

## Kalau Connection refused

Cek:
- OpenClaw gateway sudah jalan
- Port benar, biasanya `18789`
- Kalau app dalam Docker, jangan pakai `127.0.0.1`; pakai `host.docker.internal`
- Di docker-compose harus ada:
  ```yaml
  extra_hosts:
    - "host.docker.internal:host-gateway"
  ```
