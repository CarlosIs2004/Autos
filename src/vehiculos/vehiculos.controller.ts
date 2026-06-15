import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { VehiculosService } from './vehiculos.service';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { ResponseVehiculoDto } from './dto/response-vehiculo.dto';

@Controller('vehiculos')
export class VehiculosController {
  constructor(private readonly vehiculosService: VehiculosService) {}

  @Post()
  async create(@Body() createVehiculoDto: CreateVehiculoDto): Promise<ResponseVehiculoDto> {
    const vehiculo = await this.vehiculosService.create(createVehiculoDto);
    return VehiculosController.toResponse(vehiculo);
  }

  @Get()
  async findAll(): Promise<ResponseVehiculoDto[]> {
    const vehiculos = await this.vehiculosService.findAll();
    return vehiculos.map(VehiculosController.toResponse);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ResponseVehiculoDto> {
    const vehiculo = await this.vehiculosService.findOne(id);
    return VehiculosController.toResponse(vehiculo);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateVehiculoDto: UpdateVehiculoDto,
  ): Promise<ResponseVehiculoDto> {
    const vehiculo = await this.vehiculosService.update(id, updateVehiculoDto);
    return VehiculosController.toResponse(vehiculo);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.vehiculosService.remove(id);
  }

  private static toResponse(v: any): ResponseVehiculoDto {
    return {
      id: v.id,
      placa: v.placa,
      marca: v.marca,
      modelo: v.modelo,
      color: v.color,
      anio: v.anio,
      tipo: v.obtenerTipo ? v.obtenerTipo() : 'Vehiculo',
      capacidadMaletero: v.capacidadMaletero,
      cabina: v.cabina,
      capacidadCarga: v.capacidadCarga,
    };
  }
}
