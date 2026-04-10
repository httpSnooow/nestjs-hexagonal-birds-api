import { DataSource } from 'typeorm';
import { DB_CONFIG } from './database.config';

/**
 * DataSource para CLI do TypeORM (migrations / utilitários externos).
 * Usa a mesma configuração do DatabaseModule via DB_CONFIG compartilhado.
 */
export const AppDataSource = new DataSource(DB_CONFIG);
