/**
 * Joke Generator Module
 *
 * A TypeScript module for fetching random jokes from JokeAPI with built-in rate limiting
 * to prevent API abuse.
 *
 * @module joke-generator
 */

// Export types
export type {
  Joke,
  JokeOptions,
  JokeAPIResponse,
  RateLimiterConfig,
} from './lib/types'

// Export main functionality
export {
  JokeGenerator,
  getRandomJoke,
  createJokeGenerator,
  JokeAPIError,
  RateLimitError,
  RateLimiter,
} from './lib/joke-generator'
