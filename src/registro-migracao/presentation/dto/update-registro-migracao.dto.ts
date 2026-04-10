import { PartialType } from '@nestjs/swagger';
import { CreateRegistroMigracaoDto } from './create-registro-migracao.dto';

export class UpdateRegistroMigracaoDto extends PartialType(
  CreateRegistroMigracaoDto,
) {}
