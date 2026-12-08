import { expect, it } from 'vitest'
import { config } from './config'
import { RELEASE } from './content'

it('downloads the installer of the release the site describes, so a new release needs no dashboard change', () => {
  expect(config.downloadUrl).toBe(
    `https://github.com/eshaan091006-max/Rewind/releases/download/v${RELEASE.version}/${RELEASE.file}`)
})
