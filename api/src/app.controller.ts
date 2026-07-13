import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/decorators/public.decorator';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Health/liveness — open so the frontend can probe without a token.
  @Public()
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
