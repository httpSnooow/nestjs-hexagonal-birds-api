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
import { PostoObservacaoService } from '../application/posto-observacao.service';
import { CreatePostoObservacaoDto } from './dto/create-posto-observacao.dto';
import { UpdatePostoObservacaoDto } from './dto/update-posto-observacao.dto';
import type {
  CreatePostoObservacaoCommand,
  UpdatePostoObservacaoCommand,
} from '../application/domain/posto-observacao.commands';

/**
 * CONTROLLER – camada de apresentação.
 * Responsabilidade: receber HTTP, delegar ao service, formatar resposta.
 * Sem lógica de negócio. Sem acesso ao banco.
 */
@ApiTags('postos-observacao')
@Controller('postos')
export class PostoObservacaoController {
  constructor(private readonly service: PostoObservacaoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar um novo posto de observação' })
  @ApiResponse({ status: 201, description: 'Posto criado com sucesso.' })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos ou regra de negócio violada.',
  })
  criar(@Body() dto: CreatePostoObservacaoDto) {
    const command: CreatePostoObservacaoCommand = {
      coordenadas: dto.coordenadas,
      dataInstalacao: dto.dataInstalacao,
      ativo: dto.ativo,
      alturaMt: dto.alturaMt,
    };
    return this.service.criar(command);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os postos de observação' })
  @ApiResponse({ status: 200, description: 'Lista de postos retornada.' })
  listarTodos() {
    return this.service.listarTodos();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar posto de observação por ID' })
  @ApiParam({ name: 'id', description: 'ID do posto', type: Number })
  @ApiResponse({ status: 200, description: 'Posto encontrado.' })
  @ApiResponse({ status: 404, description: 'Posto não encontrado.' })
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.service.buscarPorId(id);
  }

  @Get(':id/registros')
  @ApiOperation({
    summary: 'Buscar posto com todos os registros de migração (1:N)',
  })
  @ApiParam({ name: 'id', description: 'ID do posto', type: Number })
  @ApiResponse({ status: 200, description: 'Posto com registros retornado.' })
  @ApiResponse({ status: 404, description: 'Posto não encontrado.' })
  buscarComRegistros(@Param('id', ParseIntPipe) id: number) {
    return this.service.buscarComRegistros(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar posto de observação (parcial)' })
  @ApiParam({ name: 'id', description: 'ID do posto', type: Number })
  @ApiResponse({ status: 200, description: 'Posto atualizado.' })
  @ApiResponse({ status: 404, description: 'Posto não encontrado.' })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePostoObservacaoDto,
  ) {
    const command: UpdatePostoObservacaoCommand = {
      coordenadas: dto.coordenadas,
      dataInstalacao: dto.dataInstalacao,
      ativo: dto.ativo,
      alturaMt: dto.alturaMt,
    };
    return this.service.atualizar(id, command);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir posto de observação' })
  @ApiParam({ name: 'id', description: 'ID do posto', type: Number })
  @ApiResponse({ status: 200, description: 'Posto excluído com sucesso.' })
  @ApiResponse({ status: 404, description: 'Posto não encontrado.' })
  excluir(@Param('id', ParseIntPipe) id: number) {
    return this.service.excluir(id);
  }
}
