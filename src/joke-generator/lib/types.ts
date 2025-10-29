/**
 * TypeScript interfaces for the Joke Generator module
 */

/**
 * Represents a single joke from JokeAPI
 */
export interface Joke {
  /** Error flag from API */
  error: boolean
  /** Joke category */
  category: string
  /** Type of joke: 'single' or 'twopart' */
  type: 'single' | 'twopart'
  /** The joke text (for single jokes) */
  joke?: string
  /** Setup part (for two-part jokes) */
  setup?: string
  /** Delivery part (for two-part jokes) */
  delivery?: string
  /** Flags for content filtering */
  flags: {
    nsfw: boolean
    religious: boolean
    political: boolean
    racist: boolean
    sexist: boolean
    explicit: boolean
  }
  /** Unique joke ID */
  id: number
  /** Whether joke is safe for work */
  safe: boolean
  /** Language code */
  lang: string
}

/**
 * Configuration options for fetching jokes
 */
export interface JokeOptions {
  /** Joke categories to include */
  categories?: Array<
    'Programming' | 'Misc' | 'Dark' | 'Pun' | 'Spooky' | 'Christmas'
  >
  /** Type of joke to fetch */
  type?: 'single' | 'twopart'
  /** Flags to blacklist */
  blacklistFlags?: Array<
    'nsfw' | 'religious' | 'political' | 'racist' | 'sexist' | 'explicit'
  >
  /** Search string to filter jokes */
  searchString?: string
  /** Language code (default: 'en') */
  lang?: string
  /** Amount of jokes to fetch (1-10) */
  amount?: number
}

/**
 * API response from JokeAPI
 */
export interface JokeAPIResponse {
  error: boolean
  jokes?: Joke[]
  amount?: number
  message?: string
  causedBy?: string[]
  code?: number
  additionalInfo?: string
  timestamp?: number
}

/**
 * Single joke response (extends Joke for single-joke API responses)
 */
export type JokeAPIResult = Joke | JokeAPIResponse

/**
 * Configuration for rate limiter
 */
export interface RateLimiterConfig {
  /** Maximum number of requests allowed */
  maxRequests: number
  /** Time window in milliseconds */
  windowMs: number
}
