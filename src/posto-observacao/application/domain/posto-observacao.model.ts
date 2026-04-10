/**
 * DOMAIN MODEL – PostoObservacao
 * Camada: Application (pura TypeScript, zero imports de ORM/Framework)
 * Representa o conceito de negócio, independente de como é persistido.
 */

export interface RegistroMigracaoResumo {
  id: number;
  especieAvis: string;
  dataAvistamento: string;
  nidificou: boolean;
  quantidadeIndiv: number;
  requerAuditoria: boolean;
  postoId: number;
}

export interface PostoObservacaoModel {
  id?: number;
  coordenadas: string;
  dataInstalacao: string;
  ativo: boolean;
  alturaMt: number;
  registros?: RegistroMigracaoResumo[];
}
