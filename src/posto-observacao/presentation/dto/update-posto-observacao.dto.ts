import { PartialType } from '@nestjs/swagger';
import { CreatePostoObservacaoDto } from './create-posto-observacao.dto';

export class UpdatePostoObservacaoDto extends PartialType(
  CreatePostoObservacaoDto,
) {}
