import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validateEnv } from './config/env.validation';
import { dataSourceOptions } from './database/data-source';

@Module({
  imports: [
    // Global config, validated on boot. Loads api/.env.
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    // Same connection object the migration CLI uses (single source of truth).
    TypeOrmModule.forRoot(dataSourceOptions),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
