const read = (value: string | undefined): string | null => (value && value.trim() ? value.trim() : null)

export const config = {
  downloadUrl: read(import.meta.env.VITE_DOWNLOAD_URL),
  supabaseUrl: read(import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: read(import.meta.env.VITE_SUPABASE_ANON_KEY),
  proPrice: read(import.meta.env.VITE_PRO_PRICE),
}
