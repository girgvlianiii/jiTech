
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

// Read local .env if it exists.
// Netlify environment variables take priority over .env values.
const envPath = path.join(root, '.env');

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

const { API_BASE_URL, STEP_KEY } = process.env;

if (!API_BASE_URL || !STEP_KEY) {
  throw new Error(
    'Missing API_BASE_URL or STEP_KEY. Check your .env file or Netlify environment variables.',
  );
}

// Ensure the environments directory exists.
const environmentsDir = path.join(root, 'src', 'environments');

fs.mkdirSync(environmentsDir, { recursive: true });

// Generate Angular environment files.
const environments = [
  {
    file: 'environment.ts',
    production: true,
  },
  {
    file: 'environment.development.ts',
    production: false,
  },
];

for (const environment of environments) {
  const content = `export const environment = {
  production: ${environment.production},
  baseApiUrl: ${JSON.stringify(API_BASE_URL)},
  stepKey: ${JSON.stringify(STEP_KEY)},
};
`;

  const outputPath = path.join(environmentsDir, environment.file);

  fs.writeFileSync(outputPath, content);

  console.log(`Generated ${environment.file}`);
}

console.log('Environment files generated successfully.');
