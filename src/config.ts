import { RELEASE } from './content'

const read = (value: string | undefined): string | null => (value && value.trim() ? value.trim().replace(/\/+$/, '') : null)

export const config = {
  /** The installer on the GitHub release described in content.ts, so publishing a release and
   * updating RELEASE there is all a new version needs. VITE_DOWNLOAD_URL is no longer used. */
  downloadUrl: `${RELEASE.page}/download/v${RELEASE.version}/${RELEASE.file}` as string | null,
  proPrice: read(import.meta.env.VITE_PRO_PRICE),
  /** The separate survey site (also hosts the Pro waitlist), e.g. https://rewind-survey.vercel.app */
  surveyUrl: read(import.meta.env.VITE_SURVEY_URL),
}
