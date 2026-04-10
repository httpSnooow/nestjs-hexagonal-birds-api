import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegistroMigracaoOrmEntity } from './registro-migracao.orm-entity';
import type { RegistroMigracaoRepositoryPort } from '../../../application/ports/registro-migracao.repository.port';
import type {
  RegistroMigracaoModel,
  PostoResumo,
} from '../../../application/domain/registro-migracao.model';

/**
 * ADAPTER – implementa o Port usando TypeORM.
 * Camada: Infrastructure.
 * Responsabilidade ÚNICA: persistência + mapeamento ORM Entity ↔ Domain Model.
 * SEM lógica de negócio.
 */
@Injectable()
export class RegistroMigracaoTypeOrmRepository implements RegistroMigracaoRepositoryPort {
  constructor(
    @InjectRepository(RegistroMigracaoOrmEntity)
    private readonly ormRepository: Repository<RegistroMigracaoOrmEntity>,
  ) {}

  // ─────────────────────────────────────────────────
  // MAPEAMENTO (ORM Entity → Domain Model)
  // ─────────────────────────────────────────────────

  private toModel(entity: RegistroMigracaoOrmEntity): RegistroMigracaoModel {
    const model: RegistroMigracaoModel = {
      id: entity.id,
      especieAvis: entity.especieAvis,
      dataAvistamento: entity.dataAvistamento,
      nidificou: entity.nidificou,
      quantidadeIndiv: entity.quantidadeIndiv,
      requerAuditoria: entity.requerAuditoria,
      postoId: entity.postoId,
    };
    if (entity.posto !== undefined) {
      model.posto = {
        id: entity.posto.id,
        coordenadas: entity.posto.coordenadas,
        dataInstalacao: entity.posto.dataInstalacao,
        ativo: entity.posto.ativo,
        alturaMt: entity.posto.alturaMt,
      } as PostoResumo;
    }
    return model;
  }

  // ─────────────────────────────────────────────────
  // IMPLEMENTAÇÃO DA PORT
  // ─────────────────────────────────────────────────

  async save(
    model: Omit<RegistroMigracaoModel, 'id' | 'posto'>,
  ): Promise<RegistroMigracaoModel> {
    const entity = this.ormRepository.create(model);
    const saved = await this.ormRepository.save(entity);
    return this.toModel(saved);
  }

  async findAll(): Promise<RegistroMigracaoModel[]> {
    const entities = await this.ormRepository.find({
      relations: { posto: true },
    });
    return entities.map((e) => this.toModel(e));
  }

  async findById(id: number): Promise<RegistroMigracaoModel | null> {
    const entity = await this.ormRepository.findOne({
      where: { id },
      relations: { posto: true },
    });
    return entity ? this.toModel(entity) : null;
  }

  async findByPostoEspecieData(
    postoId: number,
    especieAvis: string,
    dataAvistamento: string,
  ): Promise<RegistroMigracaoModel | null> {
    // Compara apenas a parte da DATA (YYYY-MM-DD), ignorando o horário.
    // Atende a regra: "não permitir duplicidade no mesmo DIA/posto".
    const dataParte = dataAvistamento.split('T')[0];
    const entity = await this.ormRepository
      .createQueryBuilder('r')
      .where('r.postoId = :postoId', { postoId })
      .andWhere('r.especieAvis = :especieAvis', { especieAvis })
      .andWhere('DATE(r.dataAvistamento) = DATE(:dataParte)', { dataParte })
      .getOne();
    return entity ? this.toModel(entity) : null;
  }

  async update(
    id: number,
    data: Partial<Omit<RegistroMigracaoModel, 'posto'>>,
  ): Promise<RegistroMigracaoModel> {
    // Filtra propriedades undefined para não sobrescrever campos com NULL
    const filteredData = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== undefined),
    );
    await this.ormRepository.update(id, filteredData);
    const updated = await this.ormRepository.findOne({
      where: { id },
      relations: { posto: true },
    });
    return this.toModel(updated!);
  }

  async delete(id: number): Promise<void> {
    await this.ormRepository.delete(id);
  }
}
