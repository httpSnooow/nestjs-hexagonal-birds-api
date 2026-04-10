import type { RegistroMigracaoModel } from '../domain/registro-migracao.model';

/**
 * PORT – contrato que o domínio conhece.
 * Camada: Application.
 * USA apenas o Domain Model (RegistroMigracaoModel), NUNCA a ORM Entity.
 */
export interface RegistroMigracaoRepositoryPort {
  save(
    model: Omit<RegistroMigracaoModel, 'id' | 'posto'>,
  ): Promise<RegistroMigracaoModel>;
  findAll(): Promise<RegistroMigracaoModel[]>;
  findById(id: number): Promise<RegistroMigracaoModel | null>;
  findByPostoEspecieData(
    postoId: number,
    especieAvis: string,
    dataAvistamento: string,
  ): Promise<RegistroMigracaoModel | null>;
  update(
    id: number,
    data: Partial<Omit<RegistroMigracaoModel, 'posto'>>,
  ): Promise<RegistroMigracaoModel>;
  delete(id: number): Promise<void>;
}

export const REGISTRO_MIGRACAO_REPOSITORY_PORT = Symbol(
  'RegistroMigracaoRepositoryPort',
);
