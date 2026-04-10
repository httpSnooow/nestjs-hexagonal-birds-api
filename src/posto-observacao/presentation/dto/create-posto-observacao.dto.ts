import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class CreatePostoObservacaoDto {
  @ApiProperty({
    example: '-25.4295,-49.2670',
    description:
      'Coordenadas geográficas do posto no formato "lat,long" ' +
      '(lat ∈ [-90, 90], long ∈ [-180, 180])',
    pattern: '^-?\\d{1,2}(\\.\\d+)?,-?\\d{1,3}(\\.\\d+)?$',
  })
  @IsNotEmpty({ message: 'coordenadas é obrigatório' })
  @Matches(/^-?\d{1,2}(\.\d+)?,-?\d{1,3}(\.\d+)?$/, {
    message:
      'coordenadas deve estar no formato "lat,long" com valores decimais (ex: "-25.4295,-49.2670")',
  })
  coordenadas: string;

  @ApiProperty({
    example: '2023-01-15',
    description: 'Data de instalação do posto (YYYY-MM-DD)',
  })
  @IsDateString(
    {},
    { message: 'dataInstalacao deve ser uma data válida (YYYY-MM-DD)' },
  )
  @IsNotEmpty({ message: 'dataInstalacao é obrigatório' })
  dataInstalacao: string;

  @ApiProperty({
    example: true,
    description: 'Indica se o posto está operacional',
  })
  @IsBoolean({ message: 'ativo deve ser true ou false' })
  ativo: boolean;

  @ApiProperty({
    example: 1200,
    description: 'Altitude do posto em metros (entre 500 e 3000 m)',
    minimum: 500,
    maximum: 3000,
  })
  @IsNumber({}, { message: 'alturaMt deve ser um número' })
  @Min(500, { message: 'alturaMt deve ser no mínimo 500 metros' })
  @Max(3000, { message: 'alturaMt deve ser no máximo 3000 metros' })
  alturaMt: number;
}
