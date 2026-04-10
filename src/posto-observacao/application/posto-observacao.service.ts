import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { POSTO_OBSERVACAO_REPOSITORY_PORT } from './ports/posto-observacao.repository.port';
import type { PostoObservacaoRepositoryPort } from './ports/posto-observacao.repository.port';
import type { PostoObservacaoModel } from './domain/posto-observacao.model';
import type {
  CreatePostoObservacaoCommand,
  UpdatePostoObservacaoCommand,
} from './domain/posto-observacao.commands';

/**
 * SERVICE – camada de aplicação.
 * Responsabilidade: orquestrar fluxo e aplicar regras de negócio.
 * Não importa NADA da camada de infraestrutura (sem ORM entities).
 * Depende apenas da PORT (abstração) e do Domain Model (puro TS).
 * SRP: cada validação é um método privado dedicado.
 * OCP: novas regras = novos métodos privados, sem alterar o fluxo público.
 *
 * VALIDAÇÕES IMPLEMENTADAS (7 obrigatórias + 1 regra auxiliar):
 *  V1 [Obrigatório]         – todos os campos devem ser preenchidos
 *  V2 [Consistência Temporal] – dataInstalacao não pode ser futura
 *  V3 [Regra de Negócio]    – alturaMt entre 500 e 3000 metros
 *  V4 [Regra de Negócio]    – formato de coordenadas geográficas (lat,long)
 *  V5 [Regra de Negócio]    – coordenadas devem ser únicas por posto
 *  V6 [Regra de Negócio]    – proibir desativação de posto com registros existentes
 *  V7 [Regra de Negócio]    – proibir exclusão de posto que possua registros de migração
 */
@Injectable()
export class PostoObservacaoService {
  constructor(
    @Inject(POSTO_OBSERVACAO_REPOSITORY_PORT)
    private readonly repository: PostoObservacaoRepositoryPort,
  ) {}

  // ───────────────────────────────────────────────
  // VALIDAÇÕES PRIVADAS (SRP – uma responsabilidade por método)
  // ───────────────────────────────────────────────

  /** Validação 1 [Obrigatório] – todos os campos devem ser preenchidos */
  private validarCamposObrigatorios(dto: CreatePostoObservacaoCommand): void {
    if (!dto.coordenadas || dto.coordenadas.trim() === '') {
      throw new BadRequestException(
        'O campo coordenadas é obrigatório e não pode estar vazio.',
      );
    }
    if (dto.dataInstalacao === undefined || dto.dataInstalacao === null) {
      throw new BadRequestException('O campo dataInstalacao é obrigatório.');
    }
    if (dto.ativo === undefined || dto.ativo === null) {
      throw new BadRequestException('O campo ativo é obrigatório.');
    }
    if (dto.alturaMt === undefined || dto.alturaMt === null) {
      throw new BadRequestException('O campo alturaMt é obrigatório.');
    }
  }

  /** Validação 2 [Consistência Temporal] – dataInstalacao não pode ser futura */
  private validarDataInstalacao(dataInstalacao: string): void {
    const dataInst = new Date(dataInstalacao);
    const hoje = new Date();
    hoje.setHours(23, 59, 59, 999);
    if (isNaN(dataInst.getTime())) {
      throw new BadRequestException(
        'dataInstalacao inválida. Use o formato YYYY-MM-DD.',
      );
    }
    if (dataInst > hoje) {
      throw new BadRequestException(
        'dataInstalacao não pode ser uma data futura.',
      );
    }
  }

  /** Validação 3 [Regra de Negócio] – alturaMt entre 500 e 3000 metros */
  private validarAlturaMt(alturaMt: number): void {
    if (alturaMt < 500 || alturaMt > 3000) {
      throw new BadRequestException(
        `alturaMt deve estar entre 500 e 3000 metros. Valor recebido: ${alturaMt} m.`,
      );
    }
  }

  /**
   * Validação 4 [Regra de Negócio] – formato de coordenadas geográficas.
   * Formato esperado: "lat,long" onde lat ∈ [-90, 90] e long ∈ [-180, 180],
   * ambos com parte decimal obrigatória (ex: "-25.4295,-49.2670").
   */
  private validarFormatoCoordenadas(coordenadas: string): void {
    // Regex: número decimal (com sinal opcional) vírgula número decimal
    const regex = /^-?\d{1,2}(\.\d+)?,-?\d{1,3}(\.\d+)?$/;
    if (!regex.test(coordenadas.trim())) {
      throw new BadRequestException(
        'coordenadas deve estar no formato "lat,long" com valores decimais (ex: "-25.4295,-49.2670").',
      );
    }
    const [latStr, longStr] = coordenadas.split(',');
    const lat = parseFloat(latStr);
    const long = parseFloat(longStr);
    if (lat < -90 || lat > 90) {
      throw new BadRequestException(
        `Latitude inválida: ${lat}. Deve estar entre -90 e 90.`,
      );
    }
    if (long < -180 || long > 180) {
      throw new BadRequestException(
        `Longitude inválida: ${long}. Deve estar entre -180 e 180.`,
      );
    }
  }

  /** Validação 5 [Regra de Negócio] – coordenadas devem ser únicas por posto */
  private async validarUnicidadeCoordenadas(
    coordenadas: string,
    excludeId?: number,
  ): Promise<void> {
    const exists = await this.repository.existsByCoordenadas(
      coordenadas,
      excludeId,
    );
    if (exists) {
      throw new ConflictException(
        `Já existe um PostoObservacao com as coordenadas "${coordenadas}". Coordenadas devem ser únicas.`,
      );
    }
  }

  /**
   * Validação 6 [Regra de Negócio] – proibir desativação de posto com registros.
   * Se o posto estiver sendo alterado de ativo=true para ativo=false e possuir
   * registros de migração, a operação é recusada para preservar integridade histórica.
   */
  private async validarDesativacao(
    id: number,
    postoAtual: PostoObservacaoModel,
    novoAtivo: boolean | undefined,
  ): Promise<void> {
    if (postoAtual.ativo === true && novoAtivo === false) {
      const count = await this.repository.countRegistrosByPosto(id);
      if (count > 0) {
        throw new ForbiddenException(
          `Não é possível desativar o PostoObservacao ${id} pois possui ${count} registro(s) de migração histórico(s). ` +
            `Desative após migrar ou arquivar os registros.`,
        );
      }
    }
  }

  /**
   * Validação 7 [Regra de Negócio] – proibir exclusão de posto com registros filhos.
   * Garante integridade referencial a nível de aplicação (além do ON DELETE CASCADE do banco).
   */
  private async validarExclusao(id: number): Promise<void> {
    const count = await this.repository.countRegistrosByPosto(id);
    if (count > 0) {
      throw new ConflictException(
        `Não é possível excluir o PostoObservacao ${id} pois possui ${count} registro(s) de migração associado(s). ` +
          `Exclua os registros antes de remover o posto.`,
      );
    }
  }

  // ───────────────────────────────────────────────
  // OPERAÇÕES CRUD (retornam Domain Model, não ORM Entity)
  // ───────────────────────────────────────────────

  async criar(
    dto: CreatePostoObservacaoCommand,
  ): Promise<PostoObservacaoModel> {
    this.validarCamposObrigatorios(dto);
    this.validarDataInstalacao(dto.dataInstalacao);
    this.validarAlturaMt(dto.alturaMt);
    this.validarFormatoCoordenadas(dto.coordenadas);
    await this.validarUnicidadeCoordenadas(dto.coordenadas);
    return this.repository.save({
      coordenadas: dto.coordenadas,
      dataInstalacao: dto.dataInstalacao,
      ativo: dto.ativo,
      alturaMt: dto.alturaMt,
    });
  }

  async listarTodos(): Promise<PostoObservacaoModel[]> {
    return this.repository.findAll();
  }

  async buscarPorId(id: number): Promise<PostoObservacaoModel> {
    const posto = await this.repository.findById(id);
    if (!posto) {
      throw new NotFoundException(
        `PostoObservacao com id ${id} não encontrado.`,
      );
    }
    return posto;
  }

  async buscarComRegistros(id: number): Promise<PostoObservacaoModel> {
    const posto = await this.repository.findByIdWithRegistros(id);
    if (!posto) {
      throw new NotFoundException(
        `PostoObservacao com id ${id} não encontrado.`,
      );
    }
    return posto;
  }

  async atualizar(
    id: number,
    dto: UpdatePostoObservacaoCommand,
  ): Promise<PostoObservacaoModel> {
    const postoAtual = await this.buscarPorId(id);
    if (dto.dataInstalacao) this.validarDataInstalacao(dto.dataInstalacao);
    if (dto.alturaMt !== undefined) this.validarAlturaMt(dto.alturaMt);
    if (dto.coordenadas) {
      this.validarFormatoCoordenadas(dto.coordenadas);
      await this.validarUnicidadeCoordenadas(dto.coordenadas, id);
    }
    await this.validarDesativacao(id, postoAtual, dto.ativo);
    return this.repository.update(id, {
      coordenadas: dto.coordenadas,
      dataInstalacao: dto.dataInstalacao,
      ativo: dto.ativo,
      alturaMt: dto.alturaMt,
    });
  }

  async excluir(id: number): Promise<{ message: string }> {
    await this.buscarPorId(id);
    await this.validarExclusao(id);
    await this.repository.delete(id);
    return { message: `PostoObservacao ${id} removido com sucesso.` };
  }
}
