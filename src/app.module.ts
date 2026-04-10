import { Module } from '@nestjs/common';
import { DatabaseModule } from './shared/database/database.module';
import { PostoObservacaoModule } from './posto-observacao/posto-observacao.module';
import { RegistroMigracaoModule } from './registro-migracao/registro-migracao.module';

@Module({
  imports: [DatabaseModule, PostoObservacaoModule, RegistroMigracaoModule],
})
export class AppModule {}
