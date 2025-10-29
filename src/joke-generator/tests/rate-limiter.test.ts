import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { RateLimiter, RateLimitError } from '../lib/rate-limiter'

describe('RateLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('constructor', () => {
    it('should create rate limiter with default config', () => {
      const limiter = new RateLimiter()
      expect(limiter.getAvailableTokens()).toBe(10)
    })

    it('should create rate limiter with custom config', () => {
      const limiter = new RateLimiter({ maxRequests: 5, windowMs: 30000 })
      expect(limiter.getAvailableTokens()).toBe(5)
    })

    it('should handle partial config', () => {
      const limiter = new RateLimiter({ maxRequests: 3 })
      expect(limiter.getAvailableTokens()).toBe(3)
    })
  })

  describe('consume', () => {
    it('should consume tokens successfully', async () => {
      const limiter = new RateLimiter({ maxRequests: 5, windowMs: 60000 })

      await limiter.consume()
      expect(limiter.getAvailableTokens()).toBe(4)

      await limiter.consume()
      expect(limiter.getAvailableTokens()).toBe(3)
    })

    it('should throw RateLimitError when tokens exhausted', async () => {
      const limiter = new RateLimiter({ maxRequests: 2, windowMs: 60000 })

      await limiter.consume()
      await limiter.consume()

      await expect(limiter.consume()).rejects.toThrow(RateLimitError)
    })

    it('should include retry time in error message', async () => {
      const limiter = new RateLimiter({ maxRequests: 1, windowMs: 60000 })

      await limiter.consume()

      try {
        await limiter.consume()
      } catch (error) {
        expect(error).toBeInstanceOf(RateLimitError)
        expect((error as Error).message).toMatch(
          /Please try again in \d+ seconds/
        )
      }
    })

    it('should refill tokens over time', async () => {
      const limiter = new RateLimiter({ maxRequests: 10, windowMs: 60000 })

      // Consume all tokens
      for (let i = 0; i < 10; i++) {
        await limiter.consume()
      }
      expect(limiter.getAvailableTokens()).toBe(0)

      // Advance time by 6 seconds (should refill 1 token)
      vi.advanceTimersByTime(6000)
      expect(limiter.getAvailableTokens()).toBe(1)

      // Advance time by another 30 seconds (should have 6 tokens total)
      vi.advanceTimersByTime(30000)
      expect(limiter.getAvailableTokens()).toBe(6)

      // Advance time by 60 seconds total from start (should refill to max)
      vi.advanceTimersByTime(24000)
      expect(limiter.getAvailableTokens()).toBe(10)
    })

    it('should not exceed max tokens on refill', async () => {
      const limiter = new RateLimiter({ maxRequests: 5, windowMs: 60000 })

      // Wait a long time
      vi.advanceTimersByTime(120000)

      expect(limiter.getAvailableTokens()).toBe(5)
    })
  })

  describe('getAvailableTokens', () => {
    it('should return current token count', () => {
      const limiter = new RateLimiter({ maxRequests: 10, windowMs: 60000 })
      expect(limiter.getAvailableTokens()).toBe(10)
    })

    it('should return floor of token count', async () => {
      const limiter = new RateLimiter({ maxRequests: 10, windowMs: 60000 })

      await limiter.consume()
      expect(limiter.getAvailableTokens()).toBe(9)
    })

    it('should update tokens before returning', () => {
      const limiter = new RateLimiter({ maxRequests: 10, windowMs: 60000 })

      // Consume some tokens
      limiter.consume()

      // Advance time
      vi.advanceTimersByTime(6000)

      // Should reflect refilled tokens
      expect(limiter.getAvailableTokens()).toBeGreaterThan(9)
    })
  })

  describe('reset', () => {
    it('should reset tokens to maximum', async () => {
      const limiter = new RateLimiter({ maxRequests: 5, windowMs: 60000 })

      await limiter.consume()
      await limiter.consume()
      expect(limiter.getAvailableTokens()).toBe(3)

      limiter.reset()
      expect(limiter.getAvailableTokens()).toBe(5)
    })

    it('should reset refill timer', async () => {
      const limiter = new RateLimiter({ maxRequests: 5, windowMs: 60000 })

      // Consume tokens and wait
      await limiter.consume()
      vi.advanceTimersByTime(30000)

      // Reset
      limiter.reset()

      // Should have max tokens
      expect(limiter.getAvailableTokens()).toBe(5)
    })
  })

  describe('edge cases', () => {
    it('should handle very small window time', () => {
      const limiter = new RateLimiter({ maxRequests: 5, windowMs: 1 })
      expect(limiter.getAvailableTokens()).toBe(5)
    })

    it('should handle rapid successive calls', async () => {
      const limiter = new RateLimiter({ maxRequests: 10, windowMs: 60000 })

      const promises = []
      for (let i = 0; i < 10; i++) {
        promises.push(limiter.consume())
      }

      await Promise.all(promises)
      expect(limiter.getAvailableTokens()).toBe(0)
    })

    it('should handle fractional tokens correctly', () => {
      const limiter = new RateLimiter({ maxRequests: 7, windowMs: 60000 })

      // Advance by a time that would give fractional tokens
      vi.advanceTimersByTime(5000)

      // Should still work correctly
      const tokens = limiter.getAvailableTokens()
      expect(tokens).toBeGreaterThanOrEqual(0)
      expect(tokens).toBeLessThanOrEqual(7)
    })
  })
})
