import { RateLimiterConfig } from './types'

/**
 * Custom error for rate limit exceeded
 */
export class RateLimitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RateLimitError'
  }
}

/**
 * Token bucket rate limiter implementation
 *
 * This class implements a token bucket algorithm for rate limiting.
 * Tokens are automatically refilled over time based on the configured rate.
 */
export class RateLimiter {
  private tokens: number
  private lastRefillTime: number
  private readonly maxRequests: number
  private readonly windowMs: number
  private readonly refillRate: number

  /**
   * Creates a new RateLimiter instance
   *
   * @param config - Configuration for the rate limiter
   * @param config.maxRequests - Maximum number of requests allowed (default: 10)
   * @param config.windowMs - Time window in milliseconds (default: 60000ms = 1 minute)
   */
  constructor(config: Partial<RateLimiterConfig> = {}) {
    this.maxRequests = config.maxRequests ?? 10
    this.windowMs = config.windowMs ?? 60000
    this.tokens = this.maxRequests
    this.lastRefillTime = Date.now()
    // Calculate how many tokens to add per millisecond
    this.refillRate = this.maxRequests / this.windowMs
  }

  /**
   * Refills tokens based on elapsed time since last refill
   */
  private refillTokens(): void {
    const now = Date.now()
    const timePassed = now - this.lastRefillTime
    const tokensToAdd = timePassed * this.refillRate

    this.tokens = Math.min(this.maxRequests, this.tokens + tokensToAdd)
    this.lastRefillTime = now
  }

  /**
   * Attempts to consume a token for a request
   *
   * @throws {RateLimitError} If no tokens are available
   */
  async consume(): Promise<void> {
    this.refillTokens()

    if (this.tokens < 1) {
      const timeToWait = Math.ceil((1 - this.tokens) / this.refillRate)
      throw new RateLimitError(
        `Rate limit exceeded. Please try again in ${Math.ceil(timeToWait / 1000)} seconds.`
      )
    }

    this.tokens -= 1
  }

  /**
   * Gets the current number of available tokens
   *
   * @returns Number of available tokens
   */
  getAvailableTokens(): number {
    this.refillTokens()
    return Math.floor(this.tokens)
  }

  /**
   * Resets the rate limiter to initial state
   */
  reset(): void {
    this.tokens = this.maxRequests
    this.lastRefillTime = Date.now()
  }
}
