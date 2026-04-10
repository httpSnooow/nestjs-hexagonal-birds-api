import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PostoObservacaoOrmEntity } from './posto-observacao.orm-entity';
import type { PostoObservacaoRepositoryPort } from '../../../application/ports/posto-observacao.repository.port';
import type {
  PostoObservacaoModel,
  RegistroMigracaoResumo,
} from '../../../application/domain/posto-observacao.model';

/**
 * ADAPTER – implementa o Port usando TypeORM.
 * Camada: Infrastructure.
 * Responsabilidade ÚNICA: persistência + mapeamento ORM Entity ↔ Domain Model.
 * SEM lógica de negócio.
 */
@Injectable()
export class PostoObservacaoTypeOrmRepository implements PostoObservacaoRepositoryPort {
  constructor(
    @InjectRepository(PostoObservacaoOrmEntity)
    private readonly ormRepository: Repository<PostoObservacaoOrmEntity>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  // ─────────────────────────────────────────────────
  // MAPEAMENTO (ORM Entity → Domain Model)
  // ─────────────────────────────────────────────────

  private toModel(entity: PostoObservacaoOrmEntity): PostoObservacaoModel {
    const model: PostoObservacaoModel = {
      id: entity.id,
      coordenadas: entity.coordenadas,
      dataInstalacao: entity.dataInstalacao,
      ativo: entity.ativo,
      alturaMt: entity.alturaMt,
    };
    if (entity.registros !== undefined) {
      model.registros = entity.registros.map<RegistroMigracaoResumo>((r) => ({
        id: r.id,
        especieAvis: r.especieAvis,
        dataAvistamento: r.dataAvistamento,
        nidificou: r.nidificou,
        quantidadeIndiv: r.quantidadeIndiv,
        requerAuditoria: r.requerAuditoria,
        postoId: r.postoId,
      }));
    }
    return model;
  }

  // ─────────────────────────────────────────────────
  // IMPLEMENTAÇÃO DA PORT
  // ─────────────────────────────────────────────────

  async save(
    model: Omit<PostoObservacaoModel, 'id' | 'registros'>,
  ): Promise<PostoObservacaoModel> {
    const entity = this.ormRepository.create(model);
    const saved = await this.ormRepository.save(entity);
    return this.toModel(saved);
  }

  async findAll(): Promise<PostoObservacaoModel[]> {
    const entities = await this.ormRepository.find();
    return entities.map((e) => this.toModel(e));
  }

  async findById(id: number): Promise<PostoObservacaoModel | null> {
    const entity = await this.ormRepository.findOne({ where: { id } });
    return entity ? this.toModel(entity) : null;
  }

  async findByIdWithRegistros(
    id: number,
  ): Promise<PostoObservacaoModel | null> {
    const entity = await this.ormRepository.findOne({
      where: { id },
      relations: { registros: true },
    });
    return entity ? this.toModel(entity) : null;
  }

  async update(
    id: number,
    data: Partial<Omit<PostoObservacaoModel, 'registros'>>,
  ): Promise<PostoObservacaoModel> {
    // Filtra propriedades undefined para não sobrescrever campos com NULL
    const filteredData = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== undefined),
    );
    await this.ormRepository.update(id, filteredData);
    const updated = await this.ormRepository.findOne({ where: { id } });
    return this.toModel(updated!);
  }

  async delete(id: number): Promise<void> {
    await this.ormRepository.delete(id);
  }

  async existsByCoordenadas(
    coordenadas: string,
    excludeId?: number,
  ): Promise<boolean> {
    const qb = this.ormRepository
      .createQueryBuilder('p')
      .where('p.coordenadas = :coordenadas', { coordenadas });
    if (excludeId !== undefined) {
      qb.andWhere('p.id != :excludeId', { excludeId });
    }
    const count = await qb.getCount();
    return count > 0;
  }

  async countRegistrosByPosto(postoId: number): Promise<number> {
    // Usa DataSource com QueryBuilder sobre o nome da tabela (string pura)
    // para não criar acoplamento de infra com o módulo RegistroMigracao.
    const result = await this.dataSource
      .createQueryBuilder()
      .select('COUNT(r.id)', 'total')
      .from('registro_migracao', 'r')
      .where('r.postoId = :postoId', { postoId })
      .getRawOne<{ total: string }>();
    return parseInt(result?.total ?? '0', 10);
  }
}
