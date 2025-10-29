# Gemini-api-key

This repository contains a TypeScript module for fetching random jokes from JokeAPI with built-in rate limiting.

## Joke Generator Module

A production-ready TypeScript module that provides:

- 🎯 **Simple API** for fetching random jokes from [JokeAPI](https://jokeapi.dev/)
- 🔒 **Built-in Rate Limiting** using token bucket algorithm to prevent API abuse
- 🎨 **Highly Configurable** with category filters, content filters, and search
- 💪 **Full TypeScript Support** with complete type definitions
- ⚡ **Modern Async/Await** patterns
- 🛡️ **Comprehensive Error Handling** with custom error types
- ✅ **Well Tested** with 45+ unit tests

### Quick Start

```typescript
import { getRandomJoke } from './src/joke-generator'

// Fetch a random joke
const joke = await getRandomJoke()
console.log(joke.type === 'single' ? joke.joke : `${joke.setup} - ${joke.delivery}`)
```

### Advanced Usage

```typescript
import { createJokeGenerator } from './src/joke-generator'

// Create a generator with custom rate limiting (5 requests per 30 seconds)
const generator = createJokeGenerator({
  maxRequests: 5,
  windowMs: 30000
})

// Fetch a programming joke with filters
const joke = await generator.getRandomJoke({
  categories: ['Programming'],
  type: 'single',
  blacklistFlags: ['nsfw']
})
```

### Documentation

For complete API documentation, examples, and usage guides, see the [Joke Generator README](./src/joke-generator/README.md).

### Installation

```bash
npm install
```

### Building

```bash
npm run build
```

### Testing

```bash
npm test
```

### Linting & Formatting

```bash
npm run lint
npm run format
```

## Features

### Core Implementation

- **Token Bucket Rate Limiter** - Automatic refill, configurable limits (default: 10 req/min)
- **Type-Safe API** - Complete TypeScript interfaces for jokes, options, and responses
- **Error Handling** - Custom error types (`RateLimitError`, `JokeAPIError`)
- **Flexible Configuration** - Categories, type filters, content filters, search, and language support

### Testing & Quality

- **100% Test Coverage** - 45+ unit tests covering all features and edge cases
- **ESLint & Prettier** - Code quality and formatting checks
- **TypeScript Compilation** - Strict type checking
- **Example Scripts** - Basic and advanced usage demonstrations

## License

MIT
