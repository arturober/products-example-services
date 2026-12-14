import { defineConfig, SqliteDriver, NodeSqliteDialect } from '@mikro-orm/sql';
import { SeedManager } from '@mikro-orm/seeder';
import { Product } from './entity/product.entity';

const dbName = process.env.DB_DATABASE || 'products.sqlite';

export default defineConfig({
  driver: SqliteDriver,
  dbName,
  driverOptions: new NodeSqliteDialect(dbName),
  entities: [Product],
  debug: process.env.NODE_ENV !== 'production',
  extensions: [SeedManager],
  seeder: {
    path: './src/seeders',
    defaultSeeder: 'DatabaseSeeder',
    glob: '!(*.d).{js,ts}',
    emit: 'ts',
  },
});
