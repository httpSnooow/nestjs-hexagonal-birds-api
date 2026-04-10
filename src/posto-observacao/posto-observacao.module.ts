import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostoObservacaoOrmEntity } from './infrastructure/persistence/typeorm/posto-observacao.orm-entity';
import { PostoObservacaoTypeOrmRepository } from './infrastructure/persistence/typeorm/posto-observacao.typeorm.repository';
import { PostoObservacaoService } from './application/posto-observacao.service';
import { PostoObservacaoController } from './presentation/posto-observacao.controller';
import { POSTO_OBSERVACAO_REPOSITORY_PORT } from './application/ports/posto-observacao.repository.port';

@Module({
  imports: [TypeOrmModule.forFeature([PostoObservacaoOrmEntity])],
  controllers: [PostoObservacaoController],
  providers: [
    PostoObservacaoService,
    {
      // Vincula o token (Port) à implementação concreta (Adapter)
      provide: POSTO_OBSERVACAO_REPOSITORY_PORT,
      useClass: PostoObservacaoTypeOrmRepository,
    },
  ],
  exports: [POSTO_OBSERVACAO_REPOSITORY_PORT],
})
export class PostoObservacaoModule {}
