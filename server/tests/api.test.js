const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  validateRole,
  validateRatingValue,
  validateUserPayload,
  validateStorePayload,
} = require('../src/utils/validators');
const { calculateAverageRating, compareValues } = require('../src/utils/ratingUtils');
const prisma = require('../src/config/prisma');
const { getJwtSecret } = require('../src/middleware/auth');
const app = require('../src/app');

function makeRequest(server, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const headers = {
      'Content-Type': 'application/json',
    };
    if (payload) {
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers,
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            resolve({
              status: res.statusCode,
              body: raw ? JSON.parse(raw) : null,
            });
          } catch {
            resolve({ status: res.statusCode, body: raw });
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('Strict Name validation (20-60 chars)', () => {
  assert.ok(validateName('Short Name'));
  assert.ok(validateName('A'.repeat(19)));
  assert.equal(validateName('A'.repeat(20)), null);
  assert.equal(validateName('A'.repeat(60)), null);
  assert.ok(validateName('A'.repeat(61)));
});

test('Strict Address validation (required, max 400 chars)', () => {
  assert.ok(validateAddress(''));
  assert.equal(validateAddress('123 Main Street, Bengaluru'), null);
  assert.equal(validateAddress('A'.repeat(400)), null);
  assert.ok(validateAddress('A'.repeat(401)));
});

test('Strict Password validation (8-16 chars, 1 uppercase, 1 special)', () => {
  assert.ok(validatePassword('Abc@123')); // 7 chars
  assert.ok(validatePassword('Abcdefghijk@12345')); // 17 chars
  assert.ok(validatePassword('lowercase@123')); // missing uppercase
  assert.ok(validatePassword('NoSpecial123')); // missing special
  assert.equal(validatePassword('ValidPass@1'), null);
  assert.equal(validatePassword('Admin@1234'), null);
});

test('Strict Email, Role & Rating validation', () => {
  assert.ok(validateEmail('invalid-email'));
  assert.equal(validateEmail('valid.user@example.com'), null);
  assert.ok(validateRole('SUPER_ADMIN'));
  assert.equal(validateRole('ADMIN'), null);
  assert.equal(validateRole('USER'), null);
  assert.equal(validateRole('STORE_OWNER'), null);
  assert.ok(validateRatingValue(0));
  assert.ok(validateRatingValue(6));
  assert.ok(validateRatingValue(3.5));
  assert.equal(validateRatingValue(4), null);
});

test('Rating average and comparison utilities', () => {
  assert.deepEqual(calculateAverageRating([]), { averageRating: null, totalRatings: 0 });
  assert.deepEqual(
    calculateAverageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }]),
    { averageRating: 4.3, totalRatings: 3 }
  );
  assert.ok(compareValues('Apple', 'Banana', 'asc') < 0);
  assert.ok(compareValues('Apple', 'Banana', 'desc') > 0);
});

test('Payload sanitization and validation', () => {
  const result = validateUserPayload(
    {
      name: '  Valid Twenty Char Name  ',
      email: '  USER@Example.com ',
      address: ' 42 MG Road ',
      password: 'Valid@123',
      role: 'USER',
    },
    { requireRole: true }
  );
  assert.equal(result.isValid, true);
  assert.equal(result.sanitized.name, 'Valid Twenty Char Name');
  assert.equal(result.sanitized.email, 'user@example.com');

  const storeCheck = validateStorePayload({
    name: 'Too Short',
    email: 'bad',
    address: '',
  });
  assert.equal(storeCheck.isValid, false);
  assert.ok(storeCheck.errors.name);
  assert.ok(storeCheck.errors.email);
  assert.ok(storeCheck.errors.address);
});

test('HTTP API endpoints enforce validation, auth, roles, and core workflows', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  // Preserve originals
  const origUser = { ...prisma.user };
  const origStore = { ...prisma.store };
  const origRating = { ...prisma.rating };

  const adminToken = jwt.sign(
    { id: 1, email: 'admin@storerate.com', role: 'ADMIN' },
    getJwtSecret()
  );
  const userToken = jwt.sign(
    { id: 4, email: 'user1@storerate.com', role: 'USER' },
    getJwtSecret()
  );
  const ownerToken = jwt.sign(
    { id: 2, email: 'owner1@storerate.com', role: 'STORE_OWNER' },
    getJwtSecret()
  );

  try {
    // 1. Register validation failure returns 400 with field errors
    const badRegister = await makeRequest(server, 'POST', '/api/auth/register', {
      name: 'Short',
      email: 'not-an-email',
      address: '',
      password: 'weak',
    });
    assert.equal(badRegister.status, 400);
    assert.ok(badRegister.body.errors.name);
    assert.ok(badRegister.body.errors.email);
    assert.ok(badRegister.body.errors.address);
    assert.ok(badRegister.body.errors.password);

    // 2. Register success returns 201 and JWT
    prisma.user.findUnique = async () => null;
    prisma.user.create = async ({ data }) => ({
      id: 10,
      name: data.name,
      email: data.email,
      address: data.address,
      role: data.role,
      createdAt: new Date().toISOString(),
    });

    const goodRegister = await makeRequest(server, 'POST', '/api/auth/register', {
      name: 'New Valid Normal User Name',
      email: 'newuser@example.com',
      address: '100 Main Road, Bengaluru',
      password: 'UserPass@1',
    });
    assert.equal(goodRegister.status, 201);
    assert.ok(goodRegister.body.token);
    assert.equal(goodRegister.body.user.role, 'USER');

    // 3. Login success
    const hashed = await bcrypt.hash('Admin@1234', 10);
    prisma.user.findUnique = async () => ({
      id: 1,
      name: 'System Administrator Lead',
      email: 'admin@storerate.com',
      address: 'HQ',
      role: 'ADMIN',
      password: hashed,
      createdAt: new Date().toISOString(),
    });
    const loginRes = await makeRequest(server, 'POST', '/api/auth/login', {
      email: 'admin@storerate.com',
      password: 'Admin@1234',
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.user.role, 'ADMIN');

    // 4. Role protection: USER cannot access /api/admin/dashboard
    const forbiddenAdmin = await makeRequest(
      server,
      'GET',
      '/api/admin/dashboard',
      null,
      userToken
    );
    assert.equal(forbiddenAdmin.status, 403);

    // 5. ADMIN dashboard stats
    prisma.user.count = async () => 6;
    prisma.store.count = async () => 3;
    prisma.rating.count = async () => 7;
    const statsRes = await makeRequest(
      server,
      'GET',
      '/api/admin/dashboard',
      null,
      adminToken
    );
    assert.equal(statsRes.status, 200);
    assert.deepEqual(statsRes.body, {
      totalUsers: 6,
      totalStores: 3,
      totalRatings: 7,
    });

    // 6. Update password blocked for ADMIN (403) & validated for USER
    const adminPwdUpdate = await makeRequest(
      server,
      'PATCH',
      '/api/auth/update-password',
      { currentPassword: 'Admin@1234', newPassword: 'NewAdmin@1' },
      adminToken
    );
    assert.equal(adminPwdUpdate.status, 403);

    const userPwdHash = await bcrypt.hash('User@1234', 10);
    prisma.user.findUnique = async () => ({ id: 4, password: userPwdHash });
    prisma.user.update = async () => ({ id: 4 });
    const userPwdUpdate = await makeRequest(
      server,
      'PATCH',
      '/api/auth/update-password',
      { currentPassword: 'User@1234', newPassword: 'NewUser@123' },
      userToken
    );
    assert.equal(userPwdUpdate.status, 200);

    // 7. Normal User rates a store
    prisma.store.findUnique = async () => ({ id: 1, name: 'FreshMart Organic Superstore' });
    prisma.rating.upsert = async ({ create }) => ({ rating: create.rating });
    prisma.rating.findMany = async () => [{ rating: 5 }, { rating: 4 }];
    const rateRes = await makeRequest(
      server,
      'POST',
      '/api/stores/1/rate',
      { rating: 5 },
      userToken
    );
    assert.equal(rateRes.status, 200);
    assert.equal(rateRes.body.userRating, 5);
    assert.equal(rateRes.body.averageRating, 4.5);

    // 8. Owner dashboard returns store metrics & sorted raters
    prisma.store.findUnique = async () => ({
      id: 1,
      name: 'FreshMart Organic Superstore',
      email: 'contact@freshmart.com',
      address: '45 100 Feet Road, Bengaluru',
      ratings: [
        {
          id: 1,
          rating: 5,
          createdAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:00:00.000Z',
          user: { id: 4, name: 'Rohan Verma Regular User', email: 'user1@storerate.com' },
        },
      ],
    });
    const ownerRes = await makeRequest(
      server,
      'GET',
      '/api/owner/dashboard',
      null,
      ownerToken
    );
    assert.equal(ownerRes.status, 200);
    assert.equal(ownerRes.body.averageRating, 5);
    assert.equal(ownerRes.body.totalRatings, 1);
    assert.equal(ownerRes.body.ratings.length, 1);
  } finally {
    Object.assign(prisma.user, origUser);
    Object.assign(prisma.store, origStore);
    Object.assign(prisma.rating, origRating);
    await new Promise((resolve) => server.close(resolve));
  }
});
