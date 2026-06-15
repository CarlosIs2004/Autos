import { ChildEntity, Column } from 'typeorm';
import { Vehiculo } from './vehiculo.entity';

@ChildEntity()
export class Auto extends Vehiculo {
  @Column()
  capacidadMaletero!: number;

  obtenerTipo(): string {
    return 'Auto';
  }
}
