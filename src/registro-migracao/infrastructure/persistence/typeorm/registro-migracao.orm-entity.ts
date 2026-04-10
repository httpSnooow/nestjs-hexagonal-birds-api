import {
  Column,
  Entity,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PostoObservacaoOrmEntity } from '../../../../posto-observacao/infrastructure/persistence/typeorm/posto-observacao.orm-entity';

@Entity('registro_migracao')
export class RegistroMigracaoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  especieAvis: string;

  @Column({ type: 'datetime' })
  dataAvistamento: string;

  @Column({ type: 'boolean', default: false })
  nidificou: boolean;

  @Column({ type: 'int' })
  quantidadeIndiv: number;

  /**
   * Marcador automático de auditoria especial.
   * Definido pelo Service quando nidificou = true.
   * Persiste no banco; não é fornecido pelo cliente.
   */
  @Column({ type: 'boolean', default: false })
  requerAuditoria: boolean;

  @Column({ type: 'int' })
  postoId: number;

  @ManyToOne(() => PostoObservacaoOrmEntity, (posto) => posto.registros, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'postoId' })
  posto: PostoObservacaoOrmEntity;
}
