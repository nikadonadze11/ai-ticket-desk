import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import AppDataSource from './data-source';
import { User } from '../users/entities/user.entity';
import { Role } from '../users/enums/role.enum';

/**
 * Seeds the initial admin from env (ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME).
 * Idempotent: skips if that email already exists. Run with `npm run seed`.
 */
async function seed() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? 'Admin';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin.');
  }

  await AppDataSource.initialize();
  try {
    const repo = AppDataSource.getRepository(User);
    const existing = await repo.findOne({ where: { email } });
    if (existing) {
      console.log(`Admin "${email}" already exists — skipping.`);
      return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await repo.save(repo.create({ email, name, role: Role.ADMIN, passwordHash }));
    console.log(`Seeded admin "${email}".`);
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
