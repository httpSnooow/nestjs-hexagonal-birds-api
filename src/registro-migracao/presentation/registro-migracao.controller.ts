import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RegistroMigracaoService } from '../application/registro-migracao.service';
import { CreateRegistroMigracaoDto } from './dto/create-registro-migracao.dto';
import { UpdateRegistroMigracaoDto } from './dto/update-registro-migracao.dto';
import type {
  CreateRegistroMigracaoCommand,
  UpdateRegistroMigracaoCommand,
} from '../application/domain/registro-migracao.commands';

/**
 * CONTROLLER – camada de apresentação.
 * Responsabilidade: receber HTTP, delegar ao service, formatar resposta.
 * Sem lógica de negócio.
 */
@ApiTags('registros-migracao')
@Controller('registros')
export class RegistroMigracaoController {
  constructor(private readonly service: RegistroMigracaoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar novo avistamento de migração' })
  @ApiResponse({ status: 201, description: 'Registro criado com sucesso.' })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou regra de negócio violada.',
  })
  @ApiResponse({ status: 404, description: 'Posto não encontrado.' })
  @ApiResponse({ status: 403, description: 'Posto inativo.' })
  @ApiResponse({ status: 409, description: 'Registro duplicado.' })
  criar(@Body() dto: CreateRegistroMigracaoDto) {
    const command: CreateRegistroMigracaoCommand = {
      especieAvis: dto.especieAvis,
      dataAvistamento: dto.dataAvistamento,
      nidificou: dto.nidificou,
      quantidadeIndiv: dto.quantidadeIndiv,
      postoId: dto.postoId,
    };
    return this.service.criar(command);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os registros de migração' })
  @ApiResponse({ status: 200, description: 'Lista de registros retornada.' })
  listarTodos() {
    return this.service.listarTodos();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar registro de migração por ID' })
  @ApiParam({ name: 'id', description: 'ID do registro', type: Number })
  @ApiResponse({ status: 200, description: 'Registro encontrado.' })
  @ApiResponse({ status: 404, description: 'Registro não encontrado.' })
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.service.buscarPorId(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar registro de migração (parcial)' })
  @ApiParam({ name: 'id', description: 'ID do registro', type: Number })
  @ApiResponse({ status: 200, description: 'Registro atualizado.' })
  @ApiResponse({ status: 404, description: 'Registro não encontrado.' })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRegistroMigracaoDto,
  ) {
    const command: UpdateRegistroMigracaoCommand = {
      especieAvis: dto.especieAvis,
      dataAvistamento: dto.dataAvistamento,
      nidificou: dto.nidificou,
      quantidadeIndiv: dto.quantidadeIndiv,
      postoId: dto.postoId,
    };
    return this.service.atualizar(id, command);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir registro de migração' })
  @ApiParam({ name: 'id', description: 'ID do registro', type: Number })
  @ApiResponse({ status: 200, description: 'Registro excluído com sucesso.' })
  @ApiResponse({ status: 404, description: 'Registro não encontrado.' })
  excluir(@Param('id', ParseIntPipe) id: number) {
    return this.service.excluir(id);
  }
}
