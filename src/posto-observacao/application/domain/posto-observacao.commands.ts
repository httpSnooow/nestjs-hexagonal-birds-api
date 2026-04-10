/**
 * COMMANDS – Interfaces de entrada para a camada de Aplicação (PostoObservacao).
 *
 * Desacopla o Service dos DTOs da camada de Apresentação, garantindo que
 * a camada Application não conheça detalhes de transporte HTTP (SRP + Hexagonal).
 *
 * O Controller é o único responsável por mapear DTO → Command antes de
 * acionar o Service. O Service recebe apenas Types puros do domínio.
 */

export interface CreatePostoObservacaoCommand {
  coordenadas: string;
  dataInstalacao: string;
  ativo: boolean;
  alturaMt: number;
}

export interface UpdatePostoObservacaoCommand {
  coordenadas?: string;
  dataInstalacao?: string;
  ativo?: boolean;
  alturaMt?: number;
}
