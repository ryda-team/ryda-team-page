import type {Config} from 'tailwindcss'
export default {content:['./app/**/*.{tsx,ts}','./components/**/*.{tsx,ts}'],theme:{extend:{colors:{surface:'var(--surface)',accent:'var(--accent)'}}}} satisfies Config
