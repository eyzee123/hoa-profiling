import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create subdivision
  const subdivision = await prisma.subdivision.create({
    data: {
      name: 'Pag-Asa Homes',
      location: 'Las Piñas City',
      barangay: 'Barangay Zapote',
      municipality: 'Las Piñas',
      province: 'Metro Manila',
      postalCode: '1747',
      establishedYear: 2010,
      logoUrl: null,
      primaryColor: '#3B82F6',
      accentColor: '#10B981',
      contactPerson: 'Maria Santos',
      contactEmail: 'president@pagasahomes.ph',
      contactPhone: '09123456789',
    },
  });

  console.log(`✅ Created subdivision: ${subdivision.name}`);

  // Create demo users
  const adminPassword = await hashPassword('demo123');

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@hoa.ph',
      passwordHash: adminPassword,
      firstName: 'Jose',
      lastName: 'Admin',
      role: 'SUBDIVISION_ADMIN',
      phoneNumber: '09123456789',
      subdivisionId: subdivision.id,
    },
  });

  const presidentUser = await prisma.user.create({
    data: {
      email: 'president@hoa.ph',
      passwordHash: adminPassword,
      firstName: 'Juan',
      lastName: 'President',
      role: 'HOA_PRESIDENT',
      phoneNumber: '09234567890',
      subdivisionId: subdivision.id,
    },
  });

  const secretaryUser = await prisma.user.create({
    data: {
      email: 'secretary@hoa.ph',
      passwordHash: adminPassword,
      firstName: 'Maria',
      lastName: 'Secretary',
      role: 'HOA_SECRETARY',
      phoneNumber: '09345678901',
      subdivisionId: subdivision.id,
    },
  });

  console.log('✅ Created demo users');

  // Create sample homeowners
  const homeowners = await Promise.all([
    prisma.homeowner.create({
      data: {
        subdivisionId: subdivision.id,
        firstName: 'Juan',
        lastName: 'Dela Cruz',
        middleName: 'Santos',
        fullName: 'Juan Santos Dela Cruz',
        phoneNumber: '09123456789',
        email: 'juan@email.com',
        idType: 'TIN',
        idNumber: '123-456-789-000',
        residencyType: 'OWNER',
        gender: 'M',
        dateOfBirth: new Date('1980-01-15'),
      },
    }),
    prisma.homeowner.create({
      data: {
        subdivisionId: subdivision.id,
        firstName: 'Maria',
        lastName: 'Santos',
        fullName: 'Maria Santos',
        phoneNumber: '09234567890',
        email: 'maria@email.com',
        idType: 'SSS',
        idNumber: '11-1234567-8',
        residencyType: 'TENANT',
        gender: 'F',
      },
    }),
    prisma.homeowner.create({
      data: {
        subdivisionId: subdivision.id,
        firstName: 'Pedro',
        lastName: 'Garcia',
        fullName: 'Pedro Garcia',
        phoneNumber: '09345678901',
        email: 'pedro@email.com',
        residencyType: 'OWNER',
        gender: 'M',
      },
    }),
  ]);

  console.log(`✅ Created ${homeowners.length} sample homeowners`);

  // Create sample properties
  const properties = await Promise.all([
    prisma.property.create({
      data: {
        subdivisionId: subdivision.id,
        homeownerId: homeowners[0].id,
        blockNumber: '1',
        lotNumber: '15',
        streetName: 'Maharlika Avenue',
        lotAreaSqm: 120.5,
        houseAreaSqm: 85.0,
        houseStatus: 'OCCUPIED',
        ownershipStatus: 'FULLY_PAID',
        description: 'Corner lot with main road access',
      },
    }),
    prisma.property.create({
      data: {
        subdivisionId: subdivision.id,
        homeownerId: homeowners[1].id,
        blockNumber: '1',
        lotNumber: '16',
        streetName: 'Maharlika Avenue',
        lotAreaSqm: 100.0,
        houseAreaSqm: 75.0,
        houseStatus: 'OCCUPIED',
        ownershipStatus: 'MORTGAGE',
      },
    }),
    prisma.property.create({
      data: {
        subdivisionId: subdivision.id,
        homeownerId: homeowners[2].id,
        blockNumber: '2',
        lotNumber: '5',
        streetName: 'Tagumpay Street',
        lotAreaSqm: 150.0,
        houseAreaSqm: 100.0,
        houseStatus: 'VACANT',
        ownershipStatus: 'FULLY_PAID',
      },
    }),
  ]);

  console.log(`✅ Created ${properties.length} sample properties`);

  // Create HOA members
  await Promise.all([
    prisma.hOAMember.create({
      data: {
        subdivisionId: subdivision.id,
        homeownerId: homeowners[0].id,
        propertyId: properties[0].id,
        membershipStatus: 'ACTIVE',
        joinDate: new Date('2020-01-15'),
        monthlyDuesAmount: 1500,
      },
    }),
    prisma.hOAMember.create({
      data: {
        subdivisionId: subdivision.id,
        homeownerId: homeowners[1].id,
        propertyId: properties[1].id,
        membershipStatus: 'ACTIVE',
        joinDate: new Date('2021-06-20'),
        monthlyDuesAmount: 1500,
      },
    }),
  ]);

  console.log('✅ Created HOA members');

  // Create sample households
  await Promise.all([
    prisma.household.create({
      data: {
        subdivisionId: subdivision.id,
        homeownerId: homeowners[0].id,
        headOfHousehold: 'Juan Dela Cruz',
        totalMembers: 4,
        disasterTag: 'NONE',
        members: {
          create: [
            {
              firstName: 'Juan',
              lastName: 'Dela Cruz',
              dateOfBirth: new Date('1980-01-15'),
              relation: 'Head',
              gender: 'M',
              isCriticalContact: true,
            },
            {
              firstName: 'Maria',
              lastName: 'Dela Cruz',
              dateOfBirth: new Date('1982-05-20'),
              relation: 'Spouse',
              gender: 'F',
            },
            {
              firstName: 'Jose',
              lastName: 'Dela Cruz',
              dateOfBirth: new Date('2005-03-10'),
              relation: 'Son',
              gender: 'M',
            },
          ],
        },
      },
    }),
  ]);

  console.log('✅ Created sample households');

  // Create sample payments
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  await prisma.payment.create({
    data: {
      subdivisionId: subdivision.id,
      hoaMemberId: (await prisma.hOAMember.findFirst({}))?.id || '',
      amount: 1500,
      paymentDate: lastMonth,
      dueDate: lastMonth,
      status: 'PAID',
      paymentMethod: 'Bank Transfer',
      referenceNumber: 'TXN-001-2024',
    },
  });

  console.log('✅ Created sample payments');

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((err) => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
