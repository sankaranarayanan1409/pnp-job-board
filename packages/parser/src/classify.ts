// Word lists that decide what a fragment of a role header is. Extend these when a resume is misread.

const TITLE = /\b(engineer|developer|manager|intern|analyst|designer|lead|consultant|architect|associate|specialist|director|officer|scientist|administrator|trainee|programmer|founder)\b/i;

const CITIES = ['ahmedabad', 'bengaluru', 'bangalore', 'chennai', 'coimbatore', 'delhi', 'new delhi', 'gurugram', 'gurgaon',
  'hyderabad', 'indore', 'jaipur', 'kochi', 'kolkata', 'mangaluru', 'mumbai', 'noida', 'pune', 'thiruvananthapuram',
  'london', 'new york', 'san francisco', 'seattle', 'singapore', 'dubai', 'berlin', 'toronto', 'india'];

export const isTitle = (text: string) => TITLE.test(text);

export function isLocation(text: string): boolean {
  if (/^(remote|hybrid)$/i.test(text) || /^[A-Za-z .]+, [A-Z]{2}$/.test(text)) return true;
  return CITIES.includes(text.toLowerCase().split(',')[0].trim());
}
