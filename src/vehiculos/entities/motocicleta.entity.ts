import { ChildEntity, Column } from 'typeorm';
import { Vehiculo } from './vehiculo.entity';

export enum TipoMoto {
  DEPORTIVO = 'Deportivo',
  SCOOTER = 'Scooter',
  MOTOCROSS = 'Motocross',
}

@ChildEntity()
export class Motocicleta extends Vehiculo {
  @Column({ type: 'enum', enum: TipoMoto })
  tipo!: TipoMoto;

  obtenerTipo(): string {
    return 'Moto';
  }
}
