import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REGISTRO_MIGRACAO_REPOSITORY_PORT } from './ports/registro-migracao.repository.port';
import type { RegistroMigracaoRepositoryPort } from './ports/registro-migracao.repository.port';
import { POSTO_OBSERVACAO_REPOSITORY_PORT } from '../../posto-observacao/application/ports/posto-observacao.repository.port';
import type { PostoObservacaoRepositoryPort } from '../../posto-observacao/application/ports/posto-observacao.repository.port';
import type { RegistroMigracaoModel } from './domain/registro-migracao.model';
import type {
  CreateRegistroMigracaoCommand,
  UpdateRegistroMigracaoCommand,
} from './domain/registro-migracao.commands';

/**
 * SERVICE – camada de aplicação.
 * Responsabilidade: regras de negócio do RegistroMigracao.
 * Não importa NADA de infraestrutura (sem ORM entities, sem TypeORM).
 * Injeta DOIS Ports (registro + posto) por inversão de dependência.
 * SRP: cada validação isolada em método privado próprio.
 * OCP: novas validações = novos métodos privados, fluxo público intacto.
 */
@Injectable()
export class RegistroMigracaoService {
  constructor(
    @Inject(REGISTRO_MIGRACAO_REPOSITORY_PORT)
    private readonly repository: RegistroMigracaoRepositoryPort,
    @Inject(POSTO_OBSERVACAO_REPOSITORY_PORT)
    private readonly postoRepository: PostoObservacaoRepositoryPort,
  ) {}

  // ───────────────────────────────────────────────
  // VALIDAÇÕES PRIVADAS (SRP – uma responsabilidade por método)
  // ───────────────────────────────────────────────

  /** Validação 1 [Obrigatório] – campos obrigatórios */
  private validarCamposObrigatorios(dto: CreateRegistroMigracaoCommand): void {
    const faltando: string[] = [];
    if (!dto.especieAvis || dto.especieAvis.trim() === '')
      faltando.push('especieAvis');
    if (!dto.dataAvistamento) faltando.push('dataAvistamento');
    if (dto.nidificou === undefined || dto.nidificou === null)
      faltando.push('nidificou');
    if (dto.quantidadeIndiv === undefined || dto.quantidadeIndiv === null)
      faltando.push('quantidadeIndiv');
    if (!dto.postoId) faltando.push('postoId');
    if (faltando.length > 0) {
      throw new BadRequestException(
        `Os seguintes campos são obrigatórios: ${faltando.join(', ')}.`,
      );
    }
  }

  /** Validação 2 [Consistência Temporal] – dataAvistamento não pode ser futura */
  private validarDataAvistamento(dataAvistamento: string): void {
    const dataAvist = new Date(dataAvistamento);
    if (isNaN(dataAvist.getTime())) {
      throw new BadRequestException(
        'dataAvistamento inválida. Use formato ISO 8601.',
      );
    }
    const agora = new Date();
    if (dataAvist > agora) {
      throw new BadRequestException(
        'dataAvistamento não pode ser uma data/hora futura.',
      );
    }
  }

  /** Validação 3 [Integridade FK] – postoId deve existir */
  /** Validação 4 [Integridade FK] – posto deve estar ativo */
  private async validarPosto(postoId: number): Promise<void> {
    const posto = await this.postoRepository.findById(postoId);
    if (!posto) {
      throw new NotFoundException(
        `PostoObservacao com id ${postoId} não encontrado.`,
      );
    }
    if (!posto.ativo) {
      throw new ForbiddenException(
        `O PostoObservacao com id ${postoId} está inativo. Não é possível registrar avistamentos.`,
      );
    }
  }

  /** Validação 5 [Regra de Negócio] – quantidadeIndiv >= 1 */
  private validarQuantidadeIndiv(quantidadeIndiv: number): void {
    if (quantidadeIndiv < 1) {
      throw new BadRequestException(
        'quantidadeIndiv deve ser maior ou igual a 1.',
      );
    }
  }

  /** Validação 6 [Regra de Negócio] – duplicidade espécie + data + posto */
  private async validarDuplicidade(
    postoId: number,
    especieAvis: string,
    dataAvistamento: string,
    ignorarId?: number,
  ): Promise<void> {
    const existente = await this.repository.findByPostoEspecieData(
      postoId,
      especieAvis,
      dataAvistamento,
    );
    if (existente && existente.id !== ignorarId) {
      throw new ConflictException(
        `Já existe um registro com a espécie "${especieAvis}" no posto ${postoId} na data/hora "${dataAvistamento}".`,
      );
    }
  }

  /** Validação 7 [Regra de Negócio] – nidificou = true exige quantidadeIndiv > 1 */
  private validarNidificacao(
    nidificou: boolean,
    quantidadeIndiv: number,
  ): void {
    if (nidificou && quantidadeIndiv <= 1) {
      throw new BadRequestException(
        'Quando nidificou é true (grupo reprodutor), quantidadeIndiv deve ser maior que 1.',
      );
    }
  }

  /**
   * Regra de negócio: define automaticamente requerAuditoria.
   * Se nidificou = true → requerAuditoria = true (marcação para auditoria especial).
   * Este campo é definido pela lógica de negócio, nunca pelo cliente.
   */
  private calcularRequerAuditoria(nidificou: boolean): boolean {
    return nidificou;
  }

  // ───────────────────────────────────────────────
  // OPERAÇÕES CRUD (retornam Domain Model, não ORM Entity)
  // ───────────────────────────────────────────────

  async criar(
    dto: CreateRegistroMigracaoCommand,
  ): Promise<RegistroMigracaoModel> {
    this.validarCamposObrigatorios(dto);
    this.validarDataAvistamento(dto.dataAvistamento);
    await this.validarPosto(dto.postoId);
    this.validarQuantidadeIndiv(dto.quantidadeIndiv);
    await this.validarDuplicidade(
      dto.postoId,
      dto.especieAvis,
      dto.dataAvistamento,
    );
    this.validarNidificacao(dto.nidificou, dto.quantidadeIndiv);

    const requerAuditoria = this.calcularRequerAuditoria(dto.nidificou);

    return this.repository.save({
      especieAvis: dto.especieAvis,
      dataAvistamento: dto.dataAvistamento,
      nidificou: dto.nidificou,
      quantidadeIndiv: dto.quantidadeIndiv,
      requerAuditoria,
      postoId: dto.postoId,
    });
  }

  async listarTodos(): Promise<RegistroMigracaoModel[]> {
    return this.repository.findAll();
  }

  async buscarPorId(id: number): Promise<RegistroMigracaoModel> {
    const registro = await this.repository.findById(id);
    if (!registro) {
      throw new NotFoundException(
        `RegistroMigracao com id ${id} não encontrado.`,
      );
    }
    return registro;
  }

  async atualizar(
    id: number,
    dto: UpdateRegistroMigracaoCommand,
  ): Promise<RegistroMigracaoModel> {
    const atual = await this.buscarPorId(id);
    if (dto.dataAvistamento) this.validarDataAvistamento(dto.dataAvistamento);
    if (dto.postoId) await this.validarPosto(dto.postoId);
    if (dto.quantidadeIndiv !== undefined)
      this.validarQuantidadeIndiv(dto.quantidadeIndiv);

    const nidificouFinal = dto.nidificou ?? atual.nidificou;
    const qtdFinal = dto.quantidadeIndiv ?? atual.quantidadeIndiv;
    this.validarNidificacao(nidificouFinal, qtdFinal);

    if (dto.especieAvis || dto.dataAvistamento || dto.postoId) {
      const especieFinal = dto.especieAvis ?? atual.especieAvis;
      const dataFinal = dto.dataAvistamento ?? atual.dataAvistamento;
      const postoFinal = dto.postoId ?? atual.postoId;
      await this.validarDuplicidade(postoFinal, especieFinal, dataFinal, id);
    }

    const requerAuditoria = this.calcularRequerAuditoria(nidificouFinal);

    return this.repository.update(id, {
      especieAvis: dto.especieAvis,
      dataAvistamento: dto.dataAvistamento,
      nidificou: dto.nidificou,
      quantidadeIndiv: dto.quantidadeIndiv,
      requerAuditoria,
      postoId: dto.postoId,
    });
  }

  async excluir(id: number): Promise<{ message: string }> {
    await this.buscarPorId(id);
    await this.repository.delete(id);
    return { message: `RegistroMigracao ${id} removido com sucesso.` };
  }
}
