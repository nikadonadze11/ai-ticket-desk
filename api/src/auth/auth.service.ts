import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { AuthUser, JwtPayload } from './types/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  private async validateUser(email: string, password: string): Promise<AuthUser> {
    const user = await this.users.findByEmailWithPassword(email);
    // Compare even on missing user is skipped; message stays generic either way.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return { userId: user.id, email: user.email, role: user.role };
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const user = await this.validateUser(dto.email, dto.password);
    const payload: JwtPayload = {
      sub: user.userId,
      email: user.email,
      role: user.role,
    };
    return { access_token: await this.jwt.signAsync(payload) };
  }
}
