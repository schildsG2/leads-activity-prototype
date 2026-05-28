// Seeded random for deterministic data
function seededRandom(seed) {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function pick(arr, seed) {
  return arr[Math.floor(seededRandom(seed) * arr.length)];
}

const COMPANIES = [
  { name: 'G2', sizes: ['201-500 employees', '501-1000 employees', '1001-5000 employees'] },
  { name: 'Virima', sizes: ['51-200 employees'] },
  { name: 'Cezanne HR', sizes: ['51-200 employees'] },
  { name: 'Roots Analysis', sizes: ['11-50 employees'] },
  { name: 'TechFlow Systems', sizes: ['201-500 employees'] },
  { name: 'Meridian Labs', sizes: ['501-1000 employees'] },
  { name: 'CloudNova', sizes: ['51-200 employees'] },
  { name: 'DataPulse Analytics', sizes: ['201-500 employees'] },
  { name: 'Apex Solutions', sizes: ['1001-5000 employees'] },
  { name: 'BrightEdge Software', sizes: ['201-500 employees'] },
  { name: 'Quantum Metrics', sizes: ['51-200 employees'] },
  { name: 'Synapse Digital', sizes: ['11-50 employees'] },
  { name: 'PrismaTech', sizes: ['501-1000 employees'] },
  { name: 'Velocity Partners', sizes: ['201-500 employees'] },
  { name: 'NorthStar AI', sizes: ['51-200 employees'] },
];

const INDUSTRIES = [
  'Computer Software',
  'Information Technology and Services',
  'Market Research',
  'Financial Services',
  'Healthcare',
  'Education',
  'Marketing and Advertising',
  'Human Resources',
  'Telecommunications',
  'Manufacturing',
];

const REQUEST_TYPES = [
  { value: 'document_download', label: 'Downloaded a document', weight: 0.5 },
  { value: 'contact', label: 'Requested to be contacted', weight: 0.3 },
  { value: 'request_demo', label: 'Requested a demo', weight: 0.1 },
  { value: 'free_trial', label: 'Started a free trial', weight: 0.05 },
  { value: 'custom_quote', label: 'Requested a custom quote', weight: 0.05 },
];

const FIRST_NAMES = ['Akshay', 'Sarah', 'James', 'Maria', 'Chen', 'Priya', 'David', 'Emma', 'Raj', 'Lisa', 'Michael', 'Ana', 'Tomás', 'Yuki', 'Omar', 'Katrine', 'Alex', 'Fatima', 'Jan', 'Mei', 'Carlos', 'Ingrid', 'Pavel', 'Aisha', 'Ben'];
const LAST_NAMES = ['Thakur', 'Johnson', 'Kim', 'Garcia', 'Wei', 'Sharma', 'Smith', 'Müller', 'Patel', 'Williams', 'Brown', 'Silva', 'Fernandez', 'Tanaka', 'Hassan', 'Nielsen', 'Petrov', 'Ahmed', 'Kowalski', 'Zhang', 'López', 'Svensson', 'Novak', 'Ali', 'Taylor'];
const JOB_TITLES = ['Customer Success Manager', 'VP of Engineering', 'Marketing Director', 'Product Manager', 'CTO', 'Head of Sales', 'Data Analyst', 'Solutions Architect', 'IT Director', 'Business Analyst', 'DevOps Engineer', 'Growth Lead'];
const COUNTRIES = ['US', 'IN', 'GB', 'DE', 'CA', 'AU', 'FR', 'JP', 'BR', 'NL'];
const HQ_COUNTRIES = ['United States', 'India', 'United Kingdom', 'Germany', 'Canada', 'Australia', 'France', 'Japan', 'Brazil', 'Netherlands'];

const CITIES = [
  { city: 'Bengaluru', country: 'India', iso: 'IN', continent: 'Asia', continentIso: 'AS', state: 'Karnataka', stateIso: 'KA' },
  { city: 'San Francisco', country: 'United States', iso: 'US', continent: 'North America', continentIso: 'NA', state: 'California', stateIso: 'CA' },
  { city: 'London', country: 'United Kingdom', iso: 'GB', continent: 'Europe', continentIso: 'EU', state: 'England', stateIso: 'ENG' },
  { city: 'Berlin', country: 'Germany', iso: 'DE', continent: 'Europe', continentIso: 'EU', state: 'Berlin', stateIso: 'BE' },
  { city: 'Toronto', country: 'Canada', iso: 'CA', continent: 'North America', continentIso: 'NA', state: 'Ontario', stateIso: 'ON' },
  { city: 'Sydney', country: 'Australia', iso: 'AU', continent: 'Oceania', continentIso: 'OC', state: 'New South Wales', stateIso: 'NSW' },
  { city: 'Mumbai', country: 'India', iso: 'IN', continent: 'Asia', continentIso: 'AS', state: 'Maharashtra', stateIso: 'MH' },
  { city: 'Chicago', country: 'United States', iso: 'US', continent: 'North America', continentIso: 'NA', state: 'Illinois', stateIso: 'IL' },
  { city: 'Tokyo', country: 'Japan', iso: 'JP', continent: 'Asia', continentIso: 'AS', state: 'Tokyo', stateIso: 'TK' },
  { city: 'São Paulo', country: 'Brazil', iso: 'BR', continent: 'South America', continentIso: 'SA', state: 'São Paulo', stateIso: 'SP' },
];

function pickWeighted(items, seed) {
  const r = seededRandom(seed);
  let cumulative = 0;
  for (const item of items) {
    cumulative += item.weight;
    if (r < cumulative) return item;
  }
  return items[items.length - 1];
}

function generateUUID(seed) {
  const hex = (s) => {
    const n = Math.floor(seededRandom(s) * 0xffffffff);
    return n.toString(16).padStart(8, '0');
  };
  return `${hex(seed)}-${hex(seed + 1).slice(0, 4)}-4${hex(seed + 2).slice(1, 4)}-${hex(seed + 3).slice(0, 4)}-${hex(seed + 4)}${hex(seed + 5).slice(0, 4)}`;
}

function generateDate(seed, daysAgo) {
  const now = new Date();
  const offset = Math.floor(seededRandom(seed) * daysAgo);
  const date = new Date(now);
  date.setDate(date.getDate() - offset);
  // Set a random time
  date.setHours(Math.floor(seededRandom(seed + 100) * 12) + 1);
  date.setMinutes(Math.floor(seededRandom(seed + 200) * 60));
  return date;
}

export function generateLeads(count = 25) {
  const leads = [];
  for (let i = 0; i < count; i++) {
    const seed = (i + 1) * 137;
    const company = pick(COMPANIES, seed);
    const companySize = pick(company.sizes, seed + 10);
    const industry = pick(INDUSTRIES, seed + 20);
    const requestType = pickWeighted(REQUEST_TYPES, seed + 30);
    const firstName = pick(FIRST_NAMES, seed + 40);
    const lastName = pick(LAST_NAMES, seed + 50);
    const city = pick(CITIES, seed + 60);
    const submissionDate = generateDate(seed + 70, 180); // within last 6 months

    leads.push({
      uuid: generateUUID(seed + 80),
      company: company.name,
      companySize,
      industry,
      requestType: requestType.value,
      requestTypeLabel: requestType.label,
      submissionDate,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.name.toLowerCase().replace(/\s+/g, '')}.com`,
      country: pick(COUNTRIES, seed + 90),
      jobTitle: pick(JOB_TITLES, seed + 100),
      companyHqCountry: pick(HQ_COUNTRIES, seed + 110),
      remoteIp: {
        cityName: city.city,
        countryName: city.country,
        countryIsoCode: city.iso,
        continentName: city.continent,
        continentIsoCode: city.continentIso,
        stateName: city.state,
        stateIsoCode: city.stateIso,
      },
    });
  }

  // Sort by submission date descending (most recent first)
  leads.sort((a, b) => b.submissionDate - a.submissionDate);
  return leads;
}

export const leads = generateLeads(25);

export const REQUEST_TYPE_OPTIONS = [
  { value: '', label: 'All' },
  ...REQUEST_TYPES.map((rt) => ({ value: rt.value, label: rt.label })),
];
