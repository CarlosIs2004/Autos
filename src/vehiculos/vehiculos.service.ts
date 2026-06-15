import { Injectable } from '@nestjs/common';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Vehiculo } from './entities/vehiculo.entity';
import { Repository } from 'typeorm';
import { FactoryVehiculos } from './factory/factory-vehiculos';

@Injectable()
export class VehiculosService {
  constructor(
    @InjectRepository(Vehiculo)
    private repositoryVehiculo: Repository<Vehiculo>,
  ) {}
  async create(_createVehiculoDto: CreateVehiculoDto): Promise<Vehiculo> {
    const existe = await this.repositoryVehiculo.findOne({
      where: { placa: _createVehiculoDto.datos.placa },
    });
    if (existe) {
      throw new Error(
        `Ya existe un vehículo con la placa ${_createVehiculoDto.datos.placa}`,
      );
    }
    const vehiculo = FactoryVehiculos.crear(_createVehiculoDto);
    return this.repositoryVehiculo.save(vehiculo);
  }

  async findAll(): Promise<Vehiculo[]> {
    return this.repositoryVehiculo.find();
  }

  async findOne(id: string): Promise<Vehiculo> {
    const existe = await this.repositoryVehiculo.findOne({ where: { id } });
    if (!existe) {
      throw new Error(`No se encontró un vehículo con el ID ${id}`);
    }
    return existe;
  }

  async update(
    id: string,
    _updateVehiculoDto: UpdateVehiculoDto,
  ): Promise<Vehiculo> {
    const vehiculo = await this.repositoryVehiculo.findOne({ where: { id } });
    if (!vehiculo) {
      throw new Error(`No se encontró un vehículo con el ID ${id}`);
    }
    Object.assign(vehiculo, _updateVehiculoDto.datos);
    return this.repositoryVehiculo.save(vehiculo);
  }

  async remove(id: string): Promise<void> {
    {
      const vehiculo = await this.repositoryVehiculo.findOne({ where: { id } });
      if (!vehiculo) {
        throw new Error(`No se encontró un vehículo con el ID ${id}`);
      }
      await this.repositoryVehiculo.remove(vehiculo);
    }
  }
}
