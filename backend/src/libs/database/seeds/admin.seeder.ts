import { AppDataSource } from '../db/data-source';
import { Admin } from '../entities/admin.entity';
import * as bcrypt from 'bcrypt';

async function seedAdmins() {
  try {
    await AppDataSource.initialize();
    console.log('Data Source has been initialized!');

    const adminRepository = AppDataSource.getRepository(Admin);

    const existingAdmin = await adminRepository.findOne({
      where: { username: 'admin' },
    });

    if (existingAdmin) {
      console.log('Admin already exists, skipping seed...');
      await AppDataSource.destroy();
      return;
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admins = adminRepository.create([
      {
        username: 'admin',
        password: hashedPassword,
        email: 'admin@resonagate.com',
        fullName: 'Super Admin',
        role: 'super_admin',
        isActive: true,
      },
    ]);

    await adminRepository.save(admins);

    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

void seedAdmins();
