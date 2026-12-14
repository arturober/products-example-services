import { MikroORM } from '@mikro-orm/sql';
import mikroOrmConfig from '../mikro-orm.config';
import { DatabaseSeeder } from './DatabaseSeeder';

export async function runDatabaseSeed(ormInstance?: MikroORM) {
  const orm = ormInstance ?? (await MikroORM.init(mikroOrmConfig));
  await orm.schema.update();
  await orm.seeder.seed(DatabaseSeeder);

  if (!ormInstance) {
    await orm.close(true);
  }
}

if (require.main === module) {
  runDatabaseSeed()
    .then(() => {
      console.log('Database schema synchronized and seed completed successfully!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Database seeding failed:', err);
      process.exit(1);
    });
}
