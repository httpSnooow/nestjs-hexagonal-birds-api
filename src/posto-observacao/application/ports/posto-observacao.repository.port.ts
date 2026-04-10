import type { PostoObservacaoModel } from '../domain/posto-observacao.model';

/**
 * PORT – contrato que o domínio conhece.
 * Camada: Application.
 * USA apenas o Domain Model (PostoObservacaoModel), NUNCA a ORM Entity.
 * Segue o princípio da Inversão de Dependência (DIP):
 * o Service depende desta abstração; o Adapter (infra) implementa-a.
 */
export interface PostoObservacaoRepositoryPort {
  save(
    model: Omit<PostoObservacaoModel, 'id' | 'registros'>,
  ): Promise<PostoObservacaoModel>;
  findAll(): Promise<PostoObservacaoModel[]>;
  findById(id: number): Promise<PostoObservacaoModel | null>;
  findByIdWithRegistros(id: number): Promise<PostoObservacaoModel | null>;
  update(
    id: number,
    data: Partial<Omit<PostoObservacaoModel, 'registros'>>,
  ): Promise<PostoObservacaoModel>;
  delete(id: number): Promise<void>;
  /** Verifica se outro posto já usa as mesmas coordenadas (opcional: excluir um id para updates). */
  existsByCoordenadas(
    coordenadas: string,
    excludeId?: number,
  ): Promise<boolean>;
  /** Conta quantos RegistroMigracao existem para o postoId informado. */
  countRegistrosByPosto(postoId: number): Promise<number>;
}

export const POSTO_OBSERVACAO_REPOSITORY_PORT = Symbol(
  'PostoObservacaoRepositoryPort',
);
