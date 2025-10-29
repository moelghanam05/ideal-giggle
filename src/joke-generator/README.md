# Joke Generator Module

A TypeScript module for fetching random jokes from [JokeAPI](https://jokeapi.dev/) with built-in rate limiting to prevent API abuse.

## Features

- 🎯 **Simple & Intuitive API** - Easy to use with sensible defaults
- 🔒 **Built-in Rate Limiting** - Token bucket algorithm prevents API abuse
- 🎨 **Highly Configurable** - Customize categories, filters, and search
- 💪 **TypeScript Support** - Full type definitions included
- ⚡ **Async/Await** - Modern JavaScript patterns
- 🛡️ **Error Handling** - Custom error types for better control
- ✅ **Well Tested** - Comprehensive test coverage

## Installation

```bash
npm install
```

## Quick Start

```typescript
import { getRandomJoke } from './src/joke-generator'

// Fetch a random joke
const joke = await getRandomJoke()

if (joke.type === 'single') {
  console.log(joke.joke)
} else {
  console.log(`${joke.setup} - ${joke.delivery}`)
}
```

## API Reference

### Types

#### `Joke`

Represents a joke from JokeAPI.

```typescript
interface Joke {
  error: boolean
  category: string
  type: 'single' | 'twopart'
  joke?: string        // For single jokes
  setup?: string       // For two-part jokes
  delivery?: string    // For two-part jokes
  flags: {
    nsfw: boolean
    religious: boolean
    political: boolean
    racist: boolean
    sexist: boolean
    explicit: boolean
  }
  id: number
  safe: boolean
  lang: string
}
```

#### `JokeOptions`

Configuration options for fetching jokes.

```typescript
interface JokeOptions {
  categories?: Array<'Programming' | 'Misc' | 'Dark' | 'Pun' | 'Spooky' | 'Christmas'>
  type?: 'single' | 'twopart'
  blacklistFlags?: Array<'nsfw' | 'religious' | 'political' | 'racist' | 'sexist' | 'explicit'>
  searchString?: string
  lang?: string
  amount?: number  // 1-10
}
```

#### `RateLimiterConfig`

Configuration for the rate limiter.

```typescript
interface RateLimiterConfig {
  maxRequests: number  // Maximum number of requests allowed
  windowMs: number     // Time window in milliseconds
}
```

### Functions

#### `getRandomJoke(options?: JokeOptions): Promise<Joke>`

Fetches a single random joke using the default generator.

**Parameters:**
- `options` (optional) - Configuration options for filtering jokes

**Returns:** Promise resolving to a `Joke`

**Throws:**
- `RateLimitError` - If rate limit is exceeded
- `JokeAPIError` - If the API returns an error

**Example:**
```typescript
const joke = await getRandomJoke({
  categories: ['Programming'],
  type: 'single',
  blacklistFlags: ['nsfw']
})
```

#### `createJokeGenerator(config?: RateLimiterConfig): JokeGenerator`

Creates a new `JokeGenerator` instance with custom configuration.

**Parameters:**
- `config` (optional) - Rate limiter configuration

**Returns:** New `JokeGenerator` instance

**Example:**
```typescript
const generator = createJokeGenerator({
  maxRequests: 5,
  windowMs: 30000  // 30 seconds
})
```

### Classes

#### `JokeGenerator`

Main class for fetching jokes with rate limiting.

**Constructor:**
```typescript
constructor(rateLimiter?: RateLimiter)
```

**Methods:**

##### `getRandomJoke(options?: JokeOptions): Promise<Joke>`

Fetches a single random joke.

```typescript
const joke = await generator.getRandomJoke({
  categories: ['Programming', 'Misc'],
  type: 'single'
})
```

##### `getMultipleJokes(amount: number, options?: JokeOptions): Promise<Joke[]>`

Fetches multiple random jokes (1-10).

```typescript
const jokes = await generator.getMultipleJokes(3, {
  categories: ['Programming']
})
```

##### `getAvailableRequests(): number`

Returns the current number of available requests.

```typescript
const available = generator.getAvailableRequests()
console.log(`${available} requests remaining`)
```

##### `resetRateLimit(): void`

Resets the rate limiter to initial state.

```typescript
generator.resetRateLimit()
```

#### `RateLimiter`

Token bucket rate limiter implementation.

**Constructor:**
```typescript
constructor(config?: Partial<RateLimiterConfig>)
```

**Default Configuration:**
- `maxRequests`: 10
- `windowMs`: 60000 (1 minute)

**Methods:**

##### `consume(): Promise<void>`

Attempts to consume a token for a request.

##### `getAvailableTokens(): number`

Returns the current number of available tokens.

##### `reset(): void`

Resets the rate limiter to initial state.

### Error Classes

#### `JokeAPIError`

Error thrown when the JokeAPI returns an error or request fails.

```typescript
class JokeAPIError extends Error {
  code?: number  // API error code if available
}
```

#### `RateLimitError`

Error thrown when rate limit is exceeded.

```typescript
class RateLimitError extends Error {}
```

## Usage Examples

### Example 1: Simple Usage

```typescript
import { getRandomJoke } from './src/joke-generator'

const joke = await getRandomJoke()
console.log(joke.type === 'single' ? joke.joke : `${joke.setup} - ${joke.delivery}`)
```

### Example 2: Category Filtering

```typescript
import { getRandomJoke } from './src/joke-generator'

const joke = await getRandomJoke({
  categories: ['Programming', 'Pun']
})
```

### Example 3: Content Filtering

```typescript
import { getRandomJoke } from './src/joke-generator'

const safeJoke = await getRandomJoke({
  blacklistFlags: ['nsfw', 'religious', 'political', 'racist', 'sexist', 'explicit']
})
```

### Example 4: Custom Rate Limiting

```typescript
import { createJokeGenerator } from './src/joke-generator'

const generator = createJokeGenerator({
  maxRequests: 5,
  windowMs: 30000  // 5 requests per 30 seconds
})

const joke = await generator.getRandomJoke()
console.log(`Requests remaining: ${generator.getAvailableRequests()}`)
```

### Example 5: Error Handling

```typescript
import {
  getRandomJoke,
  RateLimitError,
  JokeAPIError
} from './src/joke-generator'

try {
  const joke = await getRandomJoke()
  console.log(joke.joke || `${joke.setup} - ${joke.delivery}`)
} catch (error) {
  if (error instanceof RateLimitError) {
    console.error('Rate limit exceeded:', error.message)
  } else if (error instanceof JokeAPIError) {
    console.error('API error:', error.message)
  } else {
    console.error('Unexpected error:', error)
  }
}
```

## Running Examples

Basic example:
```bash
npm run build && node dist/joke-generator/examples/basic.js
```

Advanced example:
```bash
npm run build && node dist/joke-generator/examples/advanced.js
```

## Running Tests

```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Building

```bash
npm run build
```

## Linting

```bash
npm run lint
```

## Formatting

Check formatting:
```bash
npm run format:check
```

Auto-fix formatting:
```bash
npm run format
```

## Rate Limiting

The module uses a token bucket algorithm for rate limiting:

- **Default:** 10 requests per minute
- **Automatic refill:** Tokens refill gradually over time
- **Configurable:** Adjust `maxRequests` and `windowMs` to your needs

### Token Bucket Algorithm

The token bucket algorithm ensures smooth rate limiting:

1. A bucket starts with a maximum number of tokens
2. Each request consumes one token
3. Tokens refill at a constant rate over time
4. If no tokens are available, requests are rejected

This approach is more flexible than simple time-window limiting because it allows for bursts of activity while still maintaining an average rate.

## JokeAPI Integration

This module uses [JokeAPI v2](https://jokeapi.dev/), a free REST API that doesn't require authentication. The API provides:

- Multiple joke categories
- Content filtering options
- Support for multiple languages
- Both single-line and two-part jokes

**API Endpoint:** `https://v2.jokeapi.dev/joke/{category}`

## License

MIT

## Contributing

Contributions are welcome! Please ensure all tests pass and code follows the existing style.

## Credits

- Jokes provided by [JokeAPI](https://jokeapi.dev/)
- Built with TypeScript, Vitest, and ESLint
