import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword } from '../../utils/password.js';
import { signToken, signRefreshToken } from '../../utils/jwt.js';
import { RegisterInput, LoginInput, ChangePasswordInput } from './auth.dto.js';

const prisma = new PrismaClient();

export class AuthService {
  async register(input: RegisterInput) {
    // 检查手机号是否已注册
    const existing = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (existing) {
      throw new Error('手机号已注册');
    }

    const passwordHash = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        phone: input.phone,
        passwordHash,
        nickname: input.nickname || `用户${input.phone.slice(-4)}`,
      },
    });

    const token = signToken({ userId: user.id, phone: user.phone || undefined });
    const refreshToken = signRefreshToken({ userId: user.id, phone: user.phone || undefined });

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
      },
    };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (!user || !user.passwordHash) {
      throw new Error('手机号或密码错误');
    }

    if (user.status === 'DISABLED') {
      throw new Error('账号已被禁用');
    }

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) {
      throw new Error('手机号或密码错误');
    }

    // 更新最后登录时间
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signToken({ userId: user.id, phone: user.phone || undefined });
    const refreshToken = signRefreshToken({ userId: user.id, phone: user.phone || undefined });

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
      },
    };
  }

  async refreshToken(refreshTokenStr: string) {
    const { userId } = await import('../../utils/jwt.js').then(m => m.verifyRefreshToken(refreshTokenStr));

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.status === 'DISABLED') {
      throw new Error('用户不存在或已被禁用');
    }

    const token = signToken({ userId: user.id, phone: user.phone || undefined });
    const newRefreshToken = signRefreshToken({ userId: user.id, phone: user.phone || undefined });

    return { token, refreshToken: newRefreshToken };
  }

  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) {
      throw new Error('用户不存在');
    }

    const valid = await comparePassword(input.oldPassword, user.passwordHash);
    if (!valid) {
      throw new Error('旧密码错误');
    }

    const passwordHash = await hashPassword(input.newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { message: '密码修改成功' };
  }
}
