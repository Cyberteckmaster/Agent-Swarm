import { z } from 'zod';

// Environment variable schema with validation
const EnvSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_NAME: z.string().default('AgentSwarm'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  API_URL: z.string().url().default('http://localhost:4000'),

  // Database
  DATABASE_URL: z.string().url().startsWith('postgresql://'),

  // Redis
  REDIS_URL: z.string().url().startsWith('redis://').default('redis://localhost:6379'),

  // Object Storage
  STORAGE_PROVIDER: z.enum(['minio', 's3', 'gcs', 'azure']).default('minio'),
  STORAGE_ENDPOINT: z.string().optional(),
  STORAGE_ACCESS_KEY: z.string().optional(),
  STORAGE_SECRET_KEY: z.string().optional(),
  STORAGE_BUCKET: z.string().default('agentswarm'),
  STORAGE_USE_SSL: z.string().transform((v) => v === 'true').default('false'),

  // Auth
  AUTH_SECRET: z.string().min(1),
  AUTH_JWT_EXPIRES_IN: z.string().default('7d'),
  AUTH_SESSION_MAX_AGE: z.string().default('604800'),

  // Qwen
  QWEN_API_KEY: z.string().optional(),
  QWEN_BASE_URL: z.string().url().default('https://dashscope.aliyuncs.com/compatible-mode/v1'),
  QWEN_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  // OpenAI
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().url().default('https://api.openai.com/v1'),
  OPENAI_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  // Anthropic
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  // Ollama
  OLLAMA_BASE_URL: z.string().url().default('http://localhost:11434'),
  OLLAMA_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  // GitHub
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GITHUB_ENABLED: z.string().transform((v) => v === 'true').default('false'),

  // MCP
  MCP_SERVERS: z.string().transform((v) => JSON.parse(v || '[]')).default('[]'),

  // Sandbox
  DOCKER_HOST: z.string().default('unix:///var/run/docker.sock'),
  SANDBOX_ENABLED: z.string().transform((v) => v === 'true').default('false'),
  SANDBOX_NETWORK_POLICY: z.enum(['restricted', 'open', 'denied']).default('restricted'),
  SANDBOX_CPU_LIMIT: z.string().default('1.0'),
  SANDBOX_MEMORY_LIMIT: z.string().default('512m'),

  // Push
  PUSH_PROVIDER: z.enum(['none', 'firebase', 'apns']).default('none'),
  PUSH_FIREBASE_PROJECT_ID: z.string().optional(),
  PUSH_FIREBASE_CREDENTIALS: z.string().optional(),

  // Observability
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().url().optional(),
  OTEL_SERVICE_NAME: z.string().default('agentswarm'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('60000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),

  // Security
  CORS_ORIGINS: z.string().transform((v) => v.split(',')).default('http://localhost:3000'),
  CSRF_COOKIE_NAME: z.string().default('agentswarm.csrf'),
  CSRF_COOKIE_SECURE: z.string().transform((v) => v === 'true').default('false'),
});

export type Env = z.infer<typeof EnvSchema>;

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parseResult = EnvSchema.safeParse(process.env);

  if (!parseResult.success) {
    console.error('Invalid environment variables:', parseResult.error.format());
    throw new Error('Invalid environment configuration');
  }

  cachedEnv = parseResult.data;
  return cachedEnv;
}

export function isModelProviderEnabled(provider: 'qwen' | 'openai' | 'anthropic' | 'ollama'): boolean {
  const env = getEnv();
  
  switch (provider) {
    case 'qwen':
      return env.QWEN_ENABLED && !!env.QWEN_API_KEY;
    case 'openai':
      return env.OPENAI_ENABLED && !!env.OPENAI_API_KEY;
    case 'anthropic':
      return env.ANTHROPIC_ENABLED && !!env.ANTHROPIC_API_KEY;
    case 'ollama':
      return env.OLLAMA_ENABLED;
    default:
      return false;
  }
}

export function getSandboxConfig() {
  const env = getEnv();
  return {
    enabled: env.SANDBOX_ENABLED,
    networkPolicy: env.SANDBOX_NETWORK_POLICY,
    cpuLimit: env.SANDBOX_CPU_LIMIT,
    memoryLimit: env.SANDBOX_MEMORY_LIMIT,
    dockerHost: env.DOCKER_HOST,
  };
}

export function getStorageConfig() {
  const env = getEnv();
  return {
    provider: env.STORAGE_PROVIDER,
    endpoint: env.STORAGE_ENDPOINT,
    accessKey: env.STORAGE_ACCESS_KEY,
    secretKey: env.STORAGE_SECRET_KEY,
    bucket: env.STORAGE_BUCKET,
    useSSL: env.STORAGE_USE_SSL,
  };
}
