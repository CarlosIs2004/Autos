import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  Matches,
  MinLength,
  MaxLength,
  IsInt,
  Min,
  ValidateNested,
  IsIn,
} from 'class-validator';

export class BaseVehiculoDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z]{3}-\d{4}$/, {
    message: 'La placa debe tener el formato ABC-1234',
  })
  placa!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'La marca debe tener al menos 2 caracteres' })
  @MaxLength(30, { message: 'La marca no puede tener más de 30 caracteres' })
  @Matches(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s-]+$/, {
    message: 'La marca solo puede contener letras y espacios',
  })
  marca!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'El modelo debe tener al menos 2 caracteres' })
  @MaxLength(30, { message: 'El modelo no puede tener más de 30 caracteres' })
  @Matches(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s-]+$/, {
    message: 'El modelo solo puede contener letras y espacios',
  })
  modelo!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'El color debe tener al menos 3 caracteres' })
  @MaxLength(20, { message: 'El color no puede tener más de 20 caracteres' })
  @Matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s-]+$/, {
    message: 'El color solo puede contener letras y espacios',
  })
  color!: string;
  @IsNotEmpty()
  @Min(1885, { message: 'El año debe ser mayor o igual a 1885' })
  @IsInt({ message: 'El año debe ser un número entero' })
  anio!: number;
}

export class AutoDto extends BaseVehiculoDto {
  @IsNotEmpty()
  @IsInt({ message: 'La capacidad del maletero debe ser un número entero' })
  capacidadMaletero!: number;
}

export class MotoDto extends BaseVehiculoDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Z]{2}-\d{3}[A-Z]$/, {
    message: 'La placa de la motocicleta debe tener el formato AB-123C',
  })
  declare placa: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(Deportivo|Scooter|Motocross)$/, {
    message: 'El tipo de motocicleta debe ser Deportivo, Scooter o Motocross',
  })
  declare tipo: string;
}

export class CamionetaDto extends BaseVehiculoDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^(Doble|Simple)$/, {
    message: 'La cabina de la camioneta debe ser Doble o Simple',
  })
  declare cabina: string;

  @IsNotEmpty()
  @IsInt({ message: 'La capacidad de carga debe ser un número entero' })
  capacidadCarga!: number;
}

export class CreateVehiculoDto {
  @IsIn(['Auto', 'Moto', 'Camioneta'])
  tipo!: string;

  @ValidateNested()
  @Type((opts) => {
    const object = opts?.object as CreateVehiculoDto;
    if (!object) return BaseVehiculoDto;

    switch (object.tipo) {
      case 'Auto':
        return AutoDto;
      case 'Moto':
        return MotoDto;
      case 'Camioneta':
        return CamionetaDto;
      default:
        return BaseVehiculoDto;
    }
  })
  datos!: AutoDto | MotoDto | CamionetaDto;
}
