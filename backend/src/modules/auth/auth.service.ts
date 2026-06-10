import type { SafeUser, AuthTokens } from '../../types/index.js';
import {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  omitPassword,
} from '../../utils/crypto.js';
import { ConflictError, UnauthorizedError } from '../../utils/errors.js';
import { authRepository } from './auth.repository.js';
import type { RegisterInput, LoginInput } from './auth.types.js';

export class AuthService {
  async register(input: RegisterInput): Promise<{ user: SafeUser; tokens: AuthTokens }> {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const hashed = await hashPassword(input.password);
    const user = await authRepository.create({
      name: input.name,
      email: input.email,
      password: hashed,
    });

    const tokens = await this.issueTokens(user.id, user.email);
    return { user: omitPassword(user) as SafeUser, tokens };
  }

  async login(input: LoginInput): Promise<{ user: SafeUser; tokens: AuthTokens }> {
    const user = await authRepository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await comparePassword(input.password, user.password);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const tokens = await this.issueTokens(user.id, user.email);
    return { user: omitPassword(user) as SafeUser, tokens };
  }

  async getCurrentUser(userId: string): Promise<SafeUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    return omitPassword(user) as SafeUser;
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const stored = await authRepository.findRefreshToken(refreshToken);
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token expired or revoked');
    }

    await authRepository.deleteRefreshToken(refreshToken);
    return this.issueTokens(stored.user.id, stored.user.email);
  }

  async logout(refreshToken: string): Promise<void> {
    await authRepository.deleteRefreshToken(refreshToken);
  }

  private async issueTokens(userId: string, email: string): Promise<AuthTokens> {
    const payload = { userId, email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await authRepository.saveRefreshToken(userId, refreshToken, expiresAt);

    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
