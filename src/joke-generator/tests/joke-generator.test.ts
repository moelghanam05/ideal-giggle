import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  JokeGenerator,
  getRandomJoke,
  createJokeGenerator,
  JokeAPIError,
  RateLimitError,
  RateLimiter,
} from '../lib/joke-generator'
import { Joke } from '../lib/types'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch as typeof fetch

describe('JokeGenerator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const mockSingleJoke: Joke = {
    error: false,
    category: 'Programming',
    type: 'single',
    joke: 'Why do programmers prefer dark mode? Because light attracts bugs!',
    flags: {
      nsfw: false,
      religious: false,
      political: false,
      racist: false,
      sexist: false,
      explicit: false,
    },
    id: 1,
    safe: true,
    lang: 'en',
  }

  const mockTwoPartJoke: Joke = {
    error: false,
    category: 'Programming',
    type: 'twopart',
    setup: 'Why do Java developers wear glasses?',
    delivery: "Because they don't C#",
    flags: {
      nsfw: false,
      religious: false,
      political: false,
      racist: false,
      sexist: false,
      explicit: false,
    },
    id: 2,
    safe: true,
    lang: 'en',
  }

  describe('constructor', () => {
    it('should create instance with default rate limiter', () => {
      const generator = new JokeGenerator()
      expect(generator).toBeInstanceOf(JokeGenerator)
      expect(generator.getAvailableRequests()).toBe(10)
    })

    it('should create instance with custom rate limiter', () => {
      const rateLimiter = new RateLimiter({ maxRequests: 5, windowMs: 30000 })
      const generator = new JokeGenerator(rateLimiter)
      expect(generator.getAvailableRequests()).toBe(5)
    })
  })

  describe('getRandomJoke', () => {
    it('should fetch a single joke successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      const joke = await generator.getRandomJoke()

      expect(joke).toEqual(mockSingleJoke)
      expect(mockFetch).toHaveBeenCalledTimes(1)
    })

    it('should fetch joke with specific category', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke({ categories: ['Programming'] })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/Programming')
      )
    })

    it('should fetch joke with multiple categories', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke({ categories: ['Programming', 'Misc'] })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/Programming,Misc')
      )
    })

    it('should fetch joke with type filter', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke({ type: 'single' })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('type=single')
      )
    })

    it('should fetch joke with blacklist flags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke({ blacklistFlags: ['nsfw', 'religious'] })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('blacklistFlags=nsfw%2Creligious')
      )
    })

    it('should fetch joke with search string', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke({ searchString: 'computer' })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('contains=computer')
      )
    })

    it('should fetch joke with language', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke({ lang: 'de' })

      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('lang=de'))
    })

    it('should use default "Any" category when none specified', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke()

      expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/Any'))
    })

    it('should handle two-part jokes', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTwoPartJoke,
      })

      const generator = new JokeGenerator()
      const joke = await generator.getRandomJoke()

      expect(joke.type).toBe('twopart')
      expect(joke.setup).toBeDefined()
      expect(joke.delivery).toBeDefined()
    })

    it('should throw JokeAPIError on HTTP error', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      })

      const generator = new JokeGenerator()

      await expect(generator.getRandomJoke()).rejects.toThrow(JokeAPIError)
    })

    it('should throw JokeAPIError on API error response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: true,
          message: 'No jokes found',
          code: 106,
        }),
      })

      const generator = new JokeGenerator()

      await expect(generator.getRandomJoke()).rejects.toThrow(JokeAPIError)
    })

    it('should throw JokeAPIError on network error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      const generator = new JokeGenerator()

      await expect(generator.getRandomJoke()).rejects.toThrow(JokeAPIError)
    })

    it('should respect rate limiting', async () => {
      const rateLimiter = new RateLimiter({ maxRequests: 1, windowMs: 60000 })
      const generator = new JokeGenerator(rateLimiter)

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockSingleJoke,
      })

      // First request should succeed
      await generator.getRandomJoke()

      // Second request should fail with rate limit error
      await expect(generator.getRandomJoke()).rejects.toThrow(RateLimitError)
    })
  })

  describe('getMultipleJokes', () => {
    it('should fetch multiple jokes successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: false,
          amount: 3,
          jokes: [mockSingleJoke, mockTwoPartJoke, mockSingleJoke],
        }),
      })

      const generator = new JokeGenerator()
      const jokes = await generator.getMultipleJokes(3)

      expect(jokes).toHaveLength(3)
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('amount=3')
      )
    })

    it('should clamp amount to maximum of 10', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: false,
          amount: 10,
          jokes: new Array(10).fill(mockSingleJoke),
        }),
      })

      const generator = new JokeGenerator()
      await generator.getMultipleJokes(20)

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('amount=10')
      )
    })

    it('should clamp amount to minimum of 1', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      const jokes = await generator.getMultipleJokes(0)

      expect(jokes).toHaveLength(1)
    })

    it('should work with options', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: false,
          amount: 2,
          jokes: [mockSingleJoke, mockSingleJoke],
        }),
      })

      const generator = new JokeGenerator()
      await generator.getMultipleJokes(2, {
        categories: ['Programming'],
        type: 'single',
      })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringMatching(
          /Programming.*type=single|type=single.*Programming/
        )
      )
    })

    it('should return array even for single joke response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      const jokes = await generator.getMultipleJokes(1)

      expect(Array.isArray(jokes)).toBe(true)
      expect(jokes).toHaveLength(1)
    })
  })

  describe('getAvailableRequests', () => {
    it('should return available request count', () => {
      const generator = new JokeGenerator()
      expect(generator.getAvailableRequests()).toBe(10)
    })

    it('should update after consuming requests', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()
      await generator.getRandomJoke()

      expect(generator.getAvailableRequests()).toBe(9)
    })
  })

  describe('resetRateLimit', () => {
    it('should reset rate limiter', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const generator = new JokeGenerator()

      await generator.getRandomJoke()
      expect(generator.getAvailableRequests()).toBe(9)

      generator.resetRateLimit()
      expect(generator.getAvailableRequests()).toBe(10)
    })
  })

  describe('getRandomJoke function', () => {
    it('should use default generator', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      const joke = await getRandomJoke()
      expect(joke).toEqual(mockSingleJoke)
    })

    it('should accept options', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSingleJoke,
      })

      await getRandomJoke({ categories: ['Programming'] })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/Programming')
      )
    })
  })

  describe('createJokeGenerator function', () => {
    it('should create generator with default config', () => {
      const generator = createJokeGenerator()
      expect(generator).toBeInstanceOf(JokeGenerator)
      expect(generator.getAvailableRequests()).toBe(10)
    })

    it('should create generator with custom config', () => {
      const generator = createJokeGenerator({ maxRequests: 5, windowMs: 30000 })
      expect(generator.getAvailableRequests()).toBe(5)
    })
  })

  describe('error handling', () => {
    it('should include error code in JokeAPIError', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: true,
          message: 'Invalid category',
          code: 106,
        }),
      })

      const generator = new JokeGenerator()

      try {
        await generator.getRandomJoke()
      } catch (error) {
        expect(error).toBeInstanceOf(JokeAPIError)
        expect((error as JokeAPIError).code).toBe(106)
      }
    })

    it('should handle missing error message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: true,
        }),
      })

      const generator = new JokeGenerator()

      await expect(generator.getRandomJoke()).rejects.toThrow(
        'Unknown API error'
      )
    })
  })
})
