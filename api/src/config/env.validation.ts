import { plainToInstance } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min, Max, validateSync } from 'class-validator';

/**
 * Validated shape of process.env. Wired into ConfigModule via `validate` so the
 * app refuses to boot with missing/malformed config instead of failing later.
 */
export class EnvironmentVariables {
  // Database
  @IsString() @IsNotEmpty() DB_HOST: string;
  @IsInt() @Min(1) @Max(65535) DB_PORT: number;
  @IsString() @IsNotEmpty() DB_USER: string;
  @IsString() @IsNotEmpty() DB_PASSWORD: string;
  @IsString() @IsNotEmpty() DB_NAME: string;

  // Redis (BullMQ)
  @IsString() @IsNotEmpty() REDIS_HOST: string;
  @IsInt() @Min(1) @Max(65535) REDIS_PORT: number;

  // Auth
  @IsString() @IsNotEmpty() JWT_SECRET: string;
  @IsString() @IsNotEmpty() JWT_EXPIRES_IN: string;

  // Anthropic (personal key only)
  @IsString() @IsNotEmpty() ANTHROPIC_API_KEY: string;
  @IsString() @IsNotEmpty() ANTHROPIC_MODEL: string;

  // App
  @IsInt() @Min(1) @Max(65535) PORT: number;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true, // coerce numeric env strings to numbers
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n${errors.toString()}`);
  }
  return validated;
}
