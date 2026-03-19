# Threads CLI — Command Reference

A CLI wrapper for the Meta Threads API. Built with TypeScript, Commander, and native fetch.

## Setup

The CLI requires a `.env` file with at minimum:
```
THREADS_ACCESS_TOKEN=<token>
THREADS_USER_ID=<user-id>
```

For auth commands, also set `THREADS_APP_ID` and `THREADS_APP_SECRET`.

## Build & Run

```bash
npm run build          # Compile TypeScript to dist/
node dist/index.js     # Run the CLI
npm run dev -- <cmd>   # Run via tsx (no build needed)
npx tsx src/index.ts   # Alternative dev run
```

## Global Options

All commands accept these flags:
- `--json` — Output raw JSON instead of formatted text
- `--token <token>` — Override access token from .env
- `--user-id <id>` — Override user ID from .env

## Command Reference

### `threads post create`
Create a new Threads post (two-step: container + publish).

```bash
threads post create -t "Hello Threads!"
threads post create -t "With image" --image https://example.com/img.jpg
threads post create -t "With video" --video https://example.com/vid.mp4
threads post create -t "With link" --link https://example.com
threads post create -t "Limited" --reply-control mentioned_only
```

Options: `-t/--text` (required), `--image <url>`, `--video <url>`, `--link <url>`, `--reply-control <everyone|accounts_you_follow|mentioned_only>`

### `threads post list`
List your recent posts.

```bash
threads post list
threads post list --limit 5
threads post list --after <cursor>
```

Options: `-l/--limit <n>`, `--after <cursor>`, `--before <cursor>`

### `threads post get <id>`
Fetch a single post by its ID.

### `threads post delete <id>`
Delete a post by its ID.

### `threads post status <containerId>`
Check the publishing status of a media container. Returns: `IN_PROGRESS`, `FINISHED`, `ERROR`, `EXPIRED`, `PUBLISHED`.

### `threads post quota`
Check your publishing rate limit (quota usage out of total, with window duration).

---

### `threads reply list <postId>`
List replies to a specific post.

```bash
threads reply list <postId>
threads reply list <postId> --limit 10 --reverse
```

Options: `-l/--limit <n>`, `--after <cursor>`, `--before <cursor>`, `--reverse`

### `threads reply create <postId>`
Reply to a post.

```bash
threads reply create <postId> -t "Great post!"
threads reply create <postId> -t "With image" --image https://example.com/img.jpg
```

Options: `-t/--text` (required), `--image <url>`, `--video <url>`

### `threads reply hide <replyId>`
Hide a reply (set hide_status).

### `threads reply unhide <replyId>`
Unhide a previously hidden reply.

---

### `threads profile me`
View your own Threads profile (username, name, bio, verified status).

### `threads profile lookup <username>`
Look up another user's profile by username.

### `threads profile posts [userId]`
List posts for a profile. Defaults to your own if no userId given.

```bash
threads profile posts
threads profile posts <userId> --limit 5
```

---

### `threads insights post <postId>`
Get engagement insights for a specific post.

```bash
threads insights post <postId>
threads insights post <postId> -m views,likes
```

Default metrics: views, likes, replies, reposts, quotes.

### `threads insights user`
Get account-level insights.

```bash
threads insights user
threads insights user --since 2024-01-01 --until 2024-01-31
threads insights user -m views,followers_count
```

Default metrics: views, likes, replies, reposts, quotes, followers_count, follower_demographics.

---

### `threads search <query>`
Search Threads posts by keyword.

```bash
threads search "typescript"
threads search "threads api" -t RECENT
threads search "example" -l 10
```

Options: `-t/--type <TOP|RECENT>`, `-l/--limit <n>`, `--after <cursor>`, `--before <cursor>`

---

### `threads auth exchange`
Exchange an OAuth authorization code for an access token.

```bash
threads auth exchange --code <auth-code> --redirect-uri https://example.com/callback
```

Requires `THREADS_APP_ID` and `THREADS_APP_SECRET` in `.env`.

### `threads auth refresh`
Refresh a long-lived access token.

```bash
threads auth refresh
```

### `threads auth status`
Verify the current token by fetching your profile.

---

## Architecture

- **`src/modules/`** — Pure API functions. Each takes a `ThreadsClient` and returns typed data. No CLI concerns.
- **`src/commands/`** — Commander wiring. Each registers subcommands, calls modules, formats output.
- **`src/client.ts`** — HTTP client factory. Injects `access_token` as query param, normalizes errors into `ThreadsApiError`, `AuthenticationError`, `RateLimitError`.
- **`src/config.ts`** — Loads `.env` via dotenv, validates required vars, supports overrides.
- **`src/types.ts`** — All TypeScript interfaces.

## Error Handling

The client throws typed errors:
- `AuthenticationError` (401) — invalid or expired token
- `RateLimitError` (429) — too many requests
- `ThreadsApiError` (other) — general API errors with `statusCode`, `code`, `type`, `message`

## Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run typecheck     # Type check without emitting
```

Tests use vitest with mocked clients (`tests/helpers/mock-client.ts`). Module tests mock the HTTP client; command tests mock modules, config, and client.

## Common Workflows

### Post and check status
```bash
# Create a post
threads post create -t "My post" --json
# Returns: { "id": "..." }

# Check quota
threads post quota
```

### Monitor engagement
```bash
# Get post insights
threads insights post <post-id> --json

# Get account overview for a date range
threads insights user --since 2024-01-01 --until 2024-01-31 --json
```

### Manage replies
```bash
# List replies
threads reply list <post-id>

# Hide spam
threads reply hide <reply-id>

# Reply back
threads reply create <post-id> -t "Thanks for the feedback!"
```
