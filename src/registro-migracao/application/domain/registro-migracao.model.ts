/**
 * DOMAIN MODEL – RegistroMigracao
 * Camada: Application (pura TypeScript, zero imports de ORM/Framework)
 * Representa o conceito de negócio, independente de como é persistido.
 */

export interface PostoResumo {
  id: number;
  coordenadas: string;
  dataInstalacao: string;
  ativo: boolean;
  alturaMt: number;
}

export interface RegistroMigracaoModel {
  id?: number;
  especieAvis: string;
  dataAvistamento: string;
  nidificou: boolean;
  quantidadeIndiv: number;
  /**
   * Marcador automático de auditoria especial.
   * Definido como TRUE pelo Service quando nidificou = true.
   * Não é enviado pelo cliente; é responsabilidade da lógica de negócio.
   */
  requerAuditoria: boolean;
  postoId: number;
  posto?: PostoResumo;
}
