export class ResponseVehiculoDto {
  id!: string;
  placa!: string;
  marca!: string;
  modelo!: string;
  color!: string;
  anio!: number;
  tipo!: string;

  // Propiedades específicas para Auto
  capacidadMaletero?: number;

  // Propiedades específicas para Camioneta
  cabina?: string;
  capacidadCarga?: number;
}
