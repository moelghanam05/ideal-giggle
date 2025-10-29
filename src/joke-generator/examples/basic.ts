/**
 * Basic Example: Simple usage of the joke generator
 *
 * This example demonstrates the simplest way to fetch and display a random joke.
 */

import { getRandomJoke } from '../index'

async function basicExample() {
  console.log('=== Basic Joke Generator Example ===\n')

  try {
    // Fetch a random joke
    const joke = await getRandomJoke()

    console.log('Category:', joke.category)
    console.log('Type:', joke.type)
    console.log()

    if (joke.type === 'single') {
      console.log('Joke:', joke.joke)
    } else {
      console.log('Setup:', joke.setup)
      console.log('Delivery:', joke.delivery)
    }

    console.log('\nJoke ID:', joke.id)
    console.log('Safe:', joke.safe ? 'Yes' : 'No')
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error)
  }
}

// Run the example
basicExample()
