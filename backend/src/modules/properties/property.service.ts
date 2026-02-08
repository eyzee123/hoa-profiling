import { PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError, ConflictError } from '../../utils/errors.js';

// Property interface for type safety
interface Property {
  id: string;
  subdivisionId: string;
  blockNumber: string;
  lotNumber: string;
  streetName?: string | null;
  lotAreaSqm: number;
  houseAreaSqm?: number | null;
  houseStatus: 'OCCUPIED' | 'VACANT' | 'UNDER_CONSTRUCTION';
  ownershipStatus: 'FULLY_PAID' | 'MORTGAGE' | 'RENTED';
  homeownerId?: string | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const prisma = new PrismaClient();

export interface CreatePropertyDTO {
  blockNumber: string;
  lotNumber: string;
  streetName?: string;
  lotAreaSqm: number;
  houseAreaSqm?: number;
  houseStatus: 'OCCUPIED' | 'VACANT' | 'UNDER_CONSTRUCTION';
  ownershipStatus: 'FULLY_PAID' | 'MORTGAGE' | 'RENTED';
  homeownerId?: string;
  description?: string;
  subdivisionId: string;
}

export class PropertyService {
  async createProperty(data: CreatePropertyDTO): Promise<Property> {
    // Check for duplicate lot
    const existing = await prisma.property.findUnique({
      where: {
        subdivisionId_blockNumber_lotNumber: {
          subdivisionId: data.subdivisionId,
          blockNumber: data.blockNumber,
          lotNumber: data.lotNumber,
        },
      },
    });

    if (existing) {
      throw new ConflictError('Property with this block and lot number already exists');
    }

    return prisma.property.create({
      data,
    });
  }

  async getProperty(id: string): Promise<Property> {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        homeowner: true,
        hoaMember: true,
      },
    });

    if (!property) {
      throw new NotFoundError('Property not found');
    }

    return property;
  }

  async listProperties(
    subdivisionId: string,
    filters?: {
      houseStatus?: string;
      ownershipStatus?: string;
    },
    skip: number = 0,
    take: number = 20
  ): Promise<{ data: Property[]; total: number }> {
    const where: any = { subdivisionId };

    if (filters?.houseStatus) {
      where.houseStatus = filters.houseStatus;
    }
    if (filters?.ownershipStatus) {
      where.ownershipStatus = filters.ownershipStatus;
    }

    const [data, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: { homeowner: true },
        orderBy: { blockNumber: 'asc' },
        skip,
        take,
      }),
      prisma.property.count({ where }),
    ]);

    return { data, total };
  }

  async updateProperty(id: string, data: Partial<CreatePropertyDTO>): Promise<Property> {
    return prisma.property.update({
      where: { id },
      data,
    });
  }

  async getStatistics(subdivisionId: string) {
    const [total, occupied, vacant, underConstruction, fullyPaid, mortgage, rented] = await Promise.all([
      prisma.property.count({ where: { subdivisionId } }),
      prisma.property.count({ where: { subdivisionId, houseStatus: 'OCCUPIED' } }),
      prisma.property.count({ where: { subdivisionId, houseStatus: 'VACANT' } }),
      prisma.property.count({ where: { subdivisionId, houseStatus: 'UNDER_CONSTRUCTION' } }),
      prisma.property.count({ where: { subdivisionId, ownershipStatus: 'FULLY_PAID' } }),
      prisma.property.count({ where: { subdivisionId, ownershipStatus: 'MORTGAGE' } }),
      prisma.property.count({ where: { subdivisionId, ownershipStatus: 'RENTED' } }),
    ]);

    return {
      total,
      occupied,
      vacant,
      underConstruction,
      fullyPaid,
      mortgage,
      rented,
      occupancyRate: ((occupied / total) * 100).toFixed(2),
      ownerVsTenantRatio: {
        fully_paid: fullyPaid,
        mortgage,
        rented,
      },
    };
  }
}

export default new PropertyService();
