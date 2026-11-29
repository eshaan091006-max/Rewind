const read = (value: string | undefined): string | null => (value && value.trim() ? value.trim().replace(/\/+$/, '') : null)

export const config = {
  downloadUrl: read(import.meta.env.VITE_DOWNLOAD_URL),
  proPrice: read(import.meta.env.VITE_PRO_PRICE),
  /** The separate survey site (also hosts the Pro waitlist), e.g. https://rewind-survey.vercel.app */
  surveyUrl: read(import.meta.env.VITE_SURVEY_URL),
}
