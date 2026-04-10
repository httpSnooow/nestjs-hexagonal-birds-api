import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';

export class CreateRegistroMigracaoDto {
  @ApiProperty({
    example: 'Andorinha-do-campo',
    description: 'Nome da espécie de ave avistada',
  })
  @IsString()
  @IsNotEmpty({ message: 'especieAvis é obrigatório' })
  especieAvis: string;

  @ApiProperty({
    example: '2024-06-20T10:30:00',
    description: 'Data e hora do avistamento (ISO 8601)',
  })
  @IsDateString(
    {},
    { message: 'dataAvistamento deve ser uma data/hora válida' },
  )
  @IsNotEmpty({ message: 'dataAvistamento é obrigatório' })
  dataAvistamento: string;

  @ApiProperty({
    example: false,
    description: 'Indica se a ave nidificou na região do posto',
  })
  @IsBoolean({ message: 'nidificou deve ser true ou false' })
  nidificou: boolean;

  @ApiProperty({
    example: 5,
    description: 'Quantidade de indivíduos avistados (mínimo 1)',
    minimum: 1,
  })
  @IsInt({ message: 'quantidadeIndiv deve ser um número inteiro' })
  @Min(1, { message: 'quantidadeIndiv deve ser maior ou igual a 1' })
  quantidadeIndiv: number;

  @ApiProperty({
    example: 1,
    description: 'ID do posto de observação (FK)',
  })
  @IsInt({ message: 'postoId deve ser um número inteiro' })
  @Min(1, { message: 'postoId deve ser maior que 0' })
  postoId: number;
}
