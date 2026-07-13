import { Role } from '../../users/enums/role.enum';

/** Shape of the signed JWT payload. */
export interface JwtPayload {
  sub: string; // user id
  email: string;
  role: Role;
}

/** Shape attached to request.user after JwtStrategy validation. */
export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
}
