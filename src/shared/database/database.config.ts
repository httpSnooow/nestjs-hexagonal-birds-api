import type { DataSourceOptions } from 'typeorm';
import { PostoObservacaoOrmEntity } from '../../posto-observacao/infrastructure/persistence/typeorm/posto-observacao.orm-entity';
import { RegistroMigracaoOrmEntity } from '../../registro-migracao/infrastructure/persistence/typeorm/registro-migracao.orm-entity';

/**
 * Configuração única do banco de dados compartilhada entre:
 *  - DatabaseModule (runtime NestJS via TypeOrmModule.forRoot)
 *  - AppDataSource  (CLI de migrations / utilitários externos)
 *
 * Princípio DRY: configuração definida em um só lugar.
 */
export const DB_CONFIG: DataSourceOptions = {
  type: 'better-sqlite3',
  database: 'data/aves.db',
  synchronize: true,
  entities: [PostoObservacaoOrmEntity, RegistroMigracaoOrmEntity],
};
