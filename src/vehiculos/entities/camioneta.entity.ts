import { ChildEntity, Column } from 'typeorm';
import { Vehiculo } from './vehiculo.entity';

@ChildEntity()
export class Camioneta extends Vehiculo {
  @Column()
  cabina!: string;

  @Column()
  capacidadCarga!: number;

  obtenerTipo(): string {
    return 'Camioneta';
  }
}
