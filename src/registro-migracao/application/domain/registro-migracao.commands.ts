/**
 * COMMANDS – Interfaces de entrada para a camada de Aplicação (RegistroMigracao).
 *
 * Desacopla o Service dos DTOs da camada de Apresentação, garantindo que
 * a camada Application não conheça detalhes de transporte HTTP (SRP + Hexagonal).
 *
 * O Controller é o único responsável por mapear DTO → Command antes de
 * acionar o Service. O Service recebe apenas Types puros do domínio.
 */

export interface CreateRegistroMigracaoCommand {
  especieAvis: string;
  dataAvistamento: string;
  nidificou: boolean;
  quantidadeIndiv: number;
  postoId: number;
}

export interface UpdateRegistroMigracaoCommand {
  especieAvis?: string;
  dataAvistamento?: string;
  nidificou?: boolean;
  quantidadeIndiv?: number;
  postoId?: number;
}
