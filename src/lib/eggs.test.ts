import { expect, it } from 'vitest'
import { matchEgg } from './eggs'

it('spots the secret words at the end of what was typed', () => {
  expect(matchEgg([...'xxrewind'])).toBe('rewind')
  expect(matchEgg([...'REWIND'])).toBe('rewind')
  expect(matchEgg([...'aslp'])).toBe('slp')
  expect(matchEgg(['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'])).toBe('konami')
})

it('ignores everything else', () => {
  expect(matchEgg([...'rewin'])).toBeNull()
  expect(matchEgg([...'rewindx'])).toBeNull()
  expect(matchEgg([])).toBeNull()
})
