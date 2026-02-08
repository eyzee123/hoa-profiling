import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../../utils/errors.js';

// User interface for type safety
interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  subdivisionId: string;
  role: 'HOA_PRESIDENT' | 'HOA_SECRETARY' | 'HOA_TREASURER' | 'SUBDIVISION_ADMIN' | 'BARANGAY_LGU_VIEWER';
  isActive: boolean;
  lastLogin?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const prisma = new PrismaClient();

export class UserService {
  async getUserById(id: string): Promise<User> {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  async listUsers(subdivisionId: string): Promise<User[]> {
    return prisma.user.findMany({
      where: {
        subdivisionId,
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async deactivateUser(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }
}

export default new UserService();
