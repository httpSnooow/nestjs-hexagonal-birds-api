import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistroMigracaoOrmEntity } from './infrastructure/persistence/typeorm/registro-migracao.orm-entity';
import { RegistroMigracaoTypeOrmRepository } from './infrastructure/persistence/typeorm/registro-migracao.typeorm.repository';
import { RegistroMigracaoService } from './application/registro-migracao.service';
import { RegistroMigracaoController } from './presentation/registro-migracao.controller';
import { REGISTRO_MIGRACAO_REPOSITORY_PORT } from './application/ports/registro-migracao.repository.port';
import { PostoObservacaoModule } from '../posto-observacao/posto-observacao.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RegistroMigracaoOrmEntity]),
    PostoObservacaoModule, // importa o POSTO_OBSERVACAO_REPOSITORY_PORT exportado
  ],
  controllers: [RegistroMigracaoController],
  providers: [
    RegistroMigracaoService,
    {
      provide: REGISTRO_MIGRACAO_REPOSITORY_PORT,
      useClass: RegistroMigracaoTypeOrmRepository,
    },
  ],
})
export class RegistroMigracaoModule {}
