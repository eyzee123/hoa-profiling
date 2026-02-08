import { PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError, ConflictError } from '../../utils/errors.js';

// Homeowner interface for type safety
interface Homeowner {
  id: string;
  subdivisionId: string;
  firstName: string;
  lastName: string;
  middleName?: string | null;
  fullName: string;
  dateOfBirth?: Date | null;
  gender?: string | null;
  phoneNumber: string;
  email?: string | null;
  idType?: string | null;
  idNumber?: string | null;
  residencyType: 'OWNER' | 'TENANT' | 'CARETAKER';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const prisma = new PrismaClient();

export interface CreateHomeownerDTO {
  firstName: string;
  lastName: string;
  middleName?: string;
  phoneNumber: string;
  email?: string;
  idType?: string;
  idNumber?: string;
  residencyType: 'OWNER' | 'TENANT' | 'CARETAKER';
  gender?: string;
  dateOfBirth?: string;
  subdivisionId: string;
}

export class HomeownerService {
  async createHomeowner(data: CreateHomeownerDTO): Promise<Homeowner> {
    // Validate phone number (PH format)
    if (!this.validatePhoneNumber(data.phoneNumber)) {
      throw new ValidationError('Invalid Philippine phone number format');
    }

    // Check for duplicates
    if (data.idNumber) {
      const existing = await prisma.homeowner.findUnique({
        where: {
          subdivisionId_idNumber: {
            subdivisionId: data.subdivisionId,
            idNumber: data.idNumber,
          },
        },
      });

      if (existing) {
        throw new ConflictError('Homeowner with this ID already exists');
      }
    }

    const fullName = `${data.firstName}${data.middleName ? ' ' + data.middleName : ''} ${data.lastName}`;

    return prisma.homeowner.create({
      data: {
        subdivisionId: data.subdivisionId,
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName,
        fullName,
        phoneNumber: data.phoneNumber,
        email: data.email,
        idType: data.idType,
        idNumber: data.idNumber,
        residencyType: data.residencyType,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      },
    });
  }

  async getHomeowner(id: string): Promise<Homeowner> {
    const homeowner = await prisma.homeowner.findUnique({
      where: { id },
      include: {
        properties: true,
        households: {
          include: { members: true },
        },
        hoaMember: true,
        vehicles: true,
      },
    });

    if (!homeowner) {
      throw new NotFoundError('Homeowner not found');
    }

    return homeowner;
  }

  async listHomeowners(
    subdivisionId: string,
    skip: number = 0,
    take: number = 20
  ): Promise<{ data: Homeowner[]; total: number }> {
    const [data, total] = await Promise.all([
      prisma.homeowner.findMany({
        where: { subdivisionId, isActive: true },
        include: { hoaMember: true, properties: true },
        orderBy: { fullName: 'asc' },
        skip,
        take,
      }),
      prisma.homeowner.count({
        where: { subdivisionId, isActive: true },
      }),
    ]);

    return { data, total };
  }

  async updateHomeowner(id: string, data: Partial<CreateHomeownerDTO>): Promise<Homeowner> {
    return prisma.homeowner.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        email: data.email,
        residencyType: data.residencyType,
      },
    });
  }

  async deleteHomeowner(id: string): Promise<void> {
    await prisma.homeowner.update({
      where: { id },
      data: { isActive: false },
    });
  }

  private validatePhoneNumber(phone: string): boolean {
    // PH format: +63XXXXXXXXXX or 09XXXXXXXXX
    const phRegex = /^(\+63|0)9\d{9}$/;
    return phRegex.test(phone.replace(/[-\s]/g, ''));
  }
}

export default new HomeownerService();
