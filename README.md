# threads-cli

CLI wrapper for the [Meta Threads API](https://developers.facebook.com/docs/threads).

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your credentials
```

### Required Environment Variables

| Variable | Description |
|---|---|
| `THREADS_ACCESS_TOKEN` | Your Threads API access token |
| `THREADS_USER_ID` | Your Threads user ID |

### Optional Environment Variables

| Variable | Description | Default |
|---|---|---|
| `THREADS_APP_ID` | App ID (for auth commands) | — |
| `THREADS_APP_SECRET` | App secret (for auth commands) | — |
| `THREADS_BASE_URL` | API base URL | `https://graph.threads.net/v1.0` |

## Usage

```bash
# Build
npm run build

# Run
node dist/index.js <command> [options]

# Or use tsx for development
npm run dev -- <command> [options]
```

### Global Options

| Option | Description |
|---|---|
| `--json` | Output raw JSON instead of formatted text |
| `--token <token>` | Override access token from .env |
| `--user-id <id>` | Override user ID from .env |

## Commands

### Post Management

```bash
# Create a text post
threads post create -t "Hello Threads!"

# Create a post with an image
threads post create -t "Check this out" --image https://example.com/photo.jpg

# Create a post with link attachment
threads post create -t "Read this" --link https://example.com

# Create a post with reply control
threads post create -t "Limited replies" --reply-control mentioned_only

# List your posts
threads post list
threads post list --limit 5

# Get a specific post
threads post get <post-id>

# Delete a post
threads post delete <post-id>

# Check media container status
threads post status <container-id>

# Check publishing rate limit
threads post quota
```

### Replies

```bash
# List replies to a post
threads reply list <post-id>
threads reply list <post-id> --reverse

# Reply to a post
threads reply create <post-id> -t "Great post!"

# Reply with an image
threads reply create <post-id> -t "Look at this" --image https://example.com/img.jpg

# Hide/unhide a reply
threads reply hide <reply-id>
threads reply unhide <reply-id>
```

### Profile

```bash
# View your profile
threads profile me

# Look up a user by username
threads profile lookup <username>

# List posts for a profile
threads profile posts
threads profile posts <user-id>
threads profile posts --limit 10
```

### Insights

```bash
# Get insights for a specific post
threads insights post <post-id>
threads insights post <post-id> -m views,likes

# Get user-level insights
threads insights user
threads insights user --since 2024-01-01 --until 2024-01-31
threads insights user -m views,followers_count
```

### Search

```bash
# Search posts by keyword
threads search "typescript"
threads search "threads api" -t RECENT
threads search "threads" -l 10
```

### Authentication

```bash
# Exchange auth code for access token (requires APP_ID and APP_SECRET)
threads auth exchange --code <auth-code> --redirect-uri https://example.com/callback

# Refresh a long-lived token
threads auth refresh

# Check token status
threads auth status
```

## Development

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Type check
npm run typecheck

# Build
npm run build
```

## Architecture

The CLI uses a two-layer design:

- **`src/modules/`** — Pure API logic functions that accept a client and return typed data
- **`src/commands/`** — CLI wiring that connects modules to Commander subcommands with output formatting
- **`src/client.ts`** — HTTP client wrapper with auth injection and typed error classes
- **`src/config.ts`** — Environment variable loading with validation and overrides
