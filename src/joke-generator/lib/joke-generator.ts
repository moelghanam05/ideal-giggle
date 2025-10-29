import { RateLimiter, RateLimitError } from './rate-limiter'
import {
  Joke,
  JokeOptions,
  JokeAPIResponse,
  JokeAPIResult,
  RateLimiterConfig,
} from './types'

/**
 * Custom error for JokeAPI errors
 */
export class JokeAPIError extends Error {
  constructor(
    message: string,
    public code?: number
  ) {
    super(message)
    this.name = 'JokeAPIError'
  }
}

/**
 * Main class for fetching jokes from JokeAPI
 */
export class JokeGenerator {
  private readonly baseURL = 'https://v2.jokeapi.dev/joke'
  private rateLimiter: RateLimiter

  /**
   * Creates a new JokeGenerator instance
   *
   * @param rateLimiter - Optional custom rate limiter instance
   */
  constructor(rateLimiter?: RateLimiter) {
    this.rateLimiter = rateLimiter ?? new RateLimiter()
  }

  /**
   * Builds the API URL based on options
   *
   * @param options - Options for fetching jokes
   * @returns Complete API URL
   */
  private buildURL(options: JokeOptions = {}): string {
    const categories = options.categories?.join(',') || 'Any'
    const url = `${this.baseURL}/${categories}`

    const params = new URLSearchParams()

    if (options.type) {
      params.append('type', options.type)
    }

    if (options.blacklistFlags && options.blacklistFlags.length > 0) {
      params.append('blacklistFlags', options.blacklistFlags.join(','))
    }

    if (options.searchString) {
      params.append('contains', options.searchString)
    }

    if (options.lang) {
      params.append('lang', options.lang)
    }

    if (options.amount && options.amount > 1) {
      params.append('amount', Math.min(10, options.amount).toString())
    }

    const queryString = params.toString()
    return queryString ? `${url}?${queryString}` : url
  }

  /**
   * Fetches jokes from the API
   *
   * @param options - Options for fetching jokes
   * @returns Promise resolving to joke(s)
   * @throws {RateLimitError} If rate limit is exceeded
   * @throws {JokeAPIError} If API returns an error
   */
  private async fetchFromAPI(
    options: JokeOptions = {}
  ): Promise<Joke | Joke[]> {
    // Check rate limit
    await this.rateLimiter.consume()

    const url = this.buildURL(options)

    try {
      const response = await fetch(url)

      if (!response.ok) {
        throw new JokeAPIError(
          `HTTP error! status: ${response.status}`,
          response.status
        )
      }

      const data = (await response.json()) as JokeAPIResult

      if (data.error) {
        const errorData = data as JokeAPIResponse
        throw new JokeAPIError(
          errorData.message || 'Unknown API error',
          errorData.code
        )
      }

      // Handle multiple jokes response
      if ('jokes' in data && data.jokes && data.jokes.length > 0) {
        return data.jokes
      }

      // Handle single joke response - at this point, data is a Joke
      return data as Joke
    } catch (error) {
      if (error instanceof RateLimitError || error instanceof JokeAPIError) {
        throw error
      }
      throw new JokeAPIError(
        `Failed to fetch joke: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  /**
   * Gets a random joke from JokeAPI
   *
   * @param options - Options for filtering jokes
   * @returns Promise resolving to a single joke
   * @throws {RateLimitError} If rate limit is exceeded
   * @throws {JokeAPIError} If API returns an error
   *
   * @example
   * ```typescript
   * const generator = new JokeGenerator()
   * const joke = await generator.getRandomJoke({ categories: ['Programming'] })
   * console.log(joke.type === 'single' ? joke.joke : `${joke.setup} - ${joke.delivery}`)
   * ```
   */
  async getRandomJoke(options: JokeOptions = {}): Promise<Joke> {
    const result = await this.fetchFromAPI({ ...options, amount: 1 })
    return Array.isArray(result) ? result[0] : result
  }

  /**
   * Gets multiple random jokes from JokeAPI
   *
   * @param amount - Number of jokes to fetch (1-10)
   * @param options - Options for filtering jokes
   * @returns Promise resolving to an array of jokes
   * @throws {RateLimitError} If rate limit is exceeded
   * @throws {JokeAPIError} If API returns an error
   *
   * @example
   * ```typescript
   * const generator = new JokeGenerator()
   * const jokes = await generator.getMultipleJokes(3, { type: 'single' })
   * jokes.forEach(joke => console.log(joke.joke))
   * ```
   */
  async getMultipleJokes(
    amount: number,
    options: JokeOptions = {}
  ): Promise<Joke[]> {
    const clampedAmount = Math.max(1, Math.min(10, amount))
    const result = await this.fetchFromAPI({
      ...options,
      amount: clampedAmount,
    })
    return Array.isArray(result) ? result : [result]
  }

  /**
   * Gets the current number of available requests
   *
   * @returns Number of available requests
   */
  getAvailableRequests(): number {
    return this.rateLimiter.getAvailableTokens()
  }

  /**
   * Resets the rate limiter
   */
  resetRateLimit(): void {
    this.rateLimiter.reset()
  }
}

// Singleton instance for simple usage
const defaultGenerator = new JokeGenerator()

/**
 * Simple function to get a random joke using the default generator
 *
 * @param options - Options for filtering jokes
 * @returns Promise resolving to a random joke
 *
 * @example
 * ```typescript
 * import { getRandomJoke } from './joke-generator'
 *
 * const joke = await getRandomJoke()
 * console.log(joke)
 * ```
 */
export async function getRandomJoke(options: JokeOptions = {}): Promise<Joke> {
  return defaultGenerator.getRandomJoke(options)
}

/**
 * Creates a new JokeGenerator instance with custom configuration
 *
 * @param rateLimiterConfig - Configuration for rate limiting
 * @returns New JokeGenerator instance
 *
 * @example
 * ```typescript
 * import { createJokeGenerator } from './joke-generator'
 *
 * const generator = createJokeGenerator({ maxRequests: 5, windowMs: 30000 })
 * const joke = await generator.getRandomJoke()
 * ```
 */
export function createJokeGenerator(
  rateLimiterConfig?: Partial<RateLimiterConfig>
): JokeGenerator {
  const rateLimiter = rateLimiterConfig
    ? new RateLimiter(rateLimiterConfig)
    : undefined
  return new JokeGenerator(rateLimiter)
}

// Export all error types
export { RateLimitError, RateLimiter }
