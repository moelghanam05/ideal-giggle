/**
 * Advanced Example: Custom configuration and error handling
 *
 * This example demonstrates advanced features including:
 * - Custom rate limiting
 * - Category filtering
 * - Content filtering
 * - Error handling
 * - Multiple jokes
 */

import { createJokeGenerator, RateLimitError, JokeAPIError } from '../index'

async function advancedExample() {
  console.log('=== Advanced Joke Generator Example ===\n')

  // Create a generator with custom rate limiting (5 requests per 30 seconds)
  const generator = createJokeGenerator({
    maxRequests: 5,
    windowMs: 30000,
  })

  console.log('Rate limit: 5 requests per 30 seconds')
  console.log('Available requests:', generator.getAvailableRequests())
  console.log()

  try {
    // Example 1: Fetch a programming joke
    console.log('--- Example 1: Programming Joke ---')
    const programmingJoke = await generator.getRandomJoke({
      categories: ['Programming'],
      type: 'single',
    })
    displayJoke(programmingJoke)
    console.log('Available requests:', generator.getAvailableRequests())
    console.log()

    // Example 2: Fetch a safe joke with multiple filters
    console.log('--- Example 2: Safe Joke with Filters ---')
    const safeJoke = await generator.getRandomJoke({
      categories: ['Misc', 'Pun'],
      blacklistFlags: ['nsfw', 'religious', 'political', 'racist', 'sexist'],
    })
    displayJoke(safeJoke)
    console.log('Available requests:', generator.getAvailableRequests())
    console.log()

    // Example 3: Search for specific content
    console.log('--- Example 3: Search for "computer" ---')
    const searchJoke = await generator.getRandomJoke({
      searchString: 'computer',
    })
    displayJoke(searchJoke)
    console.log('Available requests:', generator.getAvailableRequests())
    console.log()

    // Example 4: Fetch multiple jokes at once
    console.log('--- Example 4: Multiple Jokes ---')
    const jokes = await generator.getMultipleJokes(3, {
      categories: ['Programming'],
    })
    jokes.forEach((joke, index) => {
      console.log(`\nJoke ${index + 1}:`)
      displayJoke(joke)
    })
    console.log('\nAvailable requests:', generator.getAvailableRequests())
    console.log()

    // Example 5: Demonstrate rate limiting
    console.log('--- Example 5: Rate Limiting ---')
    console.log('Trying to exceed rate limit...')
    try {
      // This should fail since we've used 4 requests and only 1 remains
      await generator.getRandomJoke()
      console.log('Request 5 succeeded')

      await generator.getRandomJoke()
      console.log('Request 6 succeeded (should not reach here)')
    } catch (error) {
      if (error instanceof RateLimitError) {
        console.log('✓ Rate limit reached as expected!')
        console.log('Error message:', error.message)
      } else {
        throw error
      }
    }

    // Example 6: Reset rate limiter
    console.log('\n--- Example 6: Reset Rate Limiter ---')
    generator.resetRateLimit()
    console.log('Rate limiter reset')
    console.log('Available requests:', generator.getAvailableRequests())
    const afterResetJoke = await generator.getRandomJoke()
    displayJoke(afterResetJoke)
  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error('Rate limit error:', error.message)
    } else if (error instanceof JokeAPIError) {
      console.error('API error:', error.message, 'Code:', error.code)
    } else {
      console.error('Unexpected error:', error)
    }
  }
}

function displayJoke(joke: {
  type: string
  joke?: string
  setup?: string
  delivery?: string
}) {
  if (joke.type === 'single') {
    console.log(joke.joke)
  } else {
    console.log(joke.setup)
    console.log('→', joke.delivery)
  }
}

// Run the example
advancedExample()
