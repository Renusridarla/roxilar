require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { validateUserPayload, validateStorePayload } = require('../src/utils/validators');

const prisma = new PrismaClient();

const SEED_USERS = [
  {
    name: 'System Administrator Lead',
    email: 'admin@storerate.com',
    password: 'Admin@1234',
    address: '100 Enterprise Plaza, Suite 400, Bengaluru, Karnataka 560001',
    role: 'ADMIN',
  },
  {
    name: 'Aarav Sharma Store Owner',
    email: 'owner1@storerate.com',
    password: 'Owner@1234',
    address: '42 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
    role: 'STORE_OWNER',
  },
  {
    name: 'Priya Nair Store Manager',
    email: 'owner2@storerate.com',
    password: 'Owner@1234',
    address: '18 Marine Drive, Churchgate, Mumbai, Maharashtra 400020',
    role: 'STORE_OWNER',
  },
  {
    name: 'Rohan Verma Regular User',
    email: 'user1@storerate.com',
    password: 'User@1234',
    address: '214 Koramangala 4th Block, Bengaluru, Karnataka 560034',
    role: 'USER',
  },
  {
    name: 'Ananya Patel Verified User',
    email: 'user2@storerate.com',
    password: 'User@1234',
    address: '77 Jubilee Hills, Road No 12, Hyderabad, Telangana 500033',
    role: 'USER',
  },
  {
    name: 'Vikram Singh Community User',
    email: 'user3@storerate.com',
    password: 'User@1234',
    address: '509 Connaught Place, Block B, New Delhi, Delhi 110001',
    role: 'USER',
  },
];

async function main() {
  console.log('Starting database seed...');

  const userMap = new Map();

  for (const userData of SEED_USERS) {
    const validation = validateUserPayload(userData, { requireRole: true });
    if (!validation.isValid) {
      throw new Error(
        `Invalid seed user "${userData.email}": ${JSON.stringify(validation.errors)}`
      );
    }

    const hashedPassword = await bcrypt.hash(validation.sanitized.password, 10);

    const user = await prisma.user.upsert({
      where: { email: validation.sanitized.email },
      update: {
        name: validation.sanitized.name,
        address: validation.sanitized.address,
        role: validation.sanitized.role,
        password: hashedPassword,
      },
      create: {
        name: validation.sanitized.name,
        email: validation.sanitized.email,
        address: validation.sanitized.address,
        role: validation.sanitized.role,
        password: hashedPassword,
      },
    });

    userMap.set(user.email, user);
  }

  const seedStores = [
    {
      name: 'FreshMart Organic Superstore',
      email: 'contact@freshmart.com',
      address: '45 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
      ownerId: userMap.get('owner1@storerate.com').id,
    },
    {
      name: 'TechHub Electronics Emporium',
      email: 'support@techhub.com',
      address: '220 Linking Road, Bandra West, Mumbai, Maharashtra 400050',
      ownerId: userMap.get('owner2@storerate.com').id,
    },
    {
      name: 'GreenLeaf Artisanal Roastery',
      email: 'hello@greenleaf.com',
      address: '14 Park Street, Taltala, Kolkata, West Bengal 700016',
      ownerId: null,
    },
  ];

  const storeMap = new Map();

  for (const storeData of seedStores) {
    const validation = validateStorePayload(storeData);
    if (!validation.isValid) {
      throw new Error(
        `Invalid seed store "${storeData.email}": ${JSON.stringify(validation.errors)}`
      );
    }

    const store = await prisma.store.upsert({
      where: { email: validation.sanitized.email },
      update: {
        name: validation.sanitized.name,
        address: validation.sanitized.address,
        ownerId: validation.sanitized.ownerId,
      },
      create: {
        name: validation.sanitized.name,
        email: validation.sanitized.email,
        address: validation.sanitized.address,
        ownerId: validation.sanitized.ownerId,
      },
    });

    storeMap.set(store.email, store);
  }

  const seedRatings = [
    { userEmail: 'user1@storerate.com', storeEmail: 'contact@freshmart.com', rating: 5 },
    { userEmail: 'user2@storerate.com', storeEmail: 'contact@freshmart.com', rating: 4 },
    { userEmail: 'user3@storerate.com', storeEmail: 'contact@freshmart.com', rating: 5 },
    { userEmail: 'user1@storerate.com', storeEmail: 'support@techhub.com', rating: 4 },
    { userEmail: 'user2@storerate.com', storeEmail: 'support@techhub.com', rating: 3 },
    { userEmail: 'user1@storerate.com', storeEmail: 'hello@greenleaf.com', rating: 5 },
    { userEmail: 'user3@storerate.com', storeEmail: 'hello@greenleaf.com', rating: 4 },
  ];

  for (const item of seedRatings) {
    const user = userMap.get(item.userEmail);
    const store = storeMap.get(item.storeEmail);

    await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: user.id,
          storeId: store.id,
        },
      },
      update: {
        rating: item.rating,
      },
      create: {
        userId: user.id,
        storeId: store.id,
        rating: item.rating,
      },
    });
  }

  console.log('Seed completed: 6 users (1 ADMIN, 2 STORE_OWNER, 3 USER), 3 stores, 7 ratings.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
