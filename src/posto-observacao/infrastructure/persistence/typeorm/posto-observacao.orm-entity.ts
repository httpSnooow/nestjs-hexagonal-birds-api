import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { RegistroMigracaoOrmEntity } from '../../../../registro-migracao/infrastructure/persistence/typeorm/registro-migracao.orm-entity';

@Entity('posto_observacao')
export class PostoObservacaoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  coordenadas: string;

  @Column({ type: 'date' })
  dataInstalacao: string;

  @Column({ type: 'boolean', default: true })
  ativo: boolean;

  @Column({ type: 'float' })
  alturaMt: number;

  @OneToMany(() => RegistroMigracaoOrmEntity, (registro) => registro.posto)
  registros: RegistroMigracaoOrmEntity[];
}
