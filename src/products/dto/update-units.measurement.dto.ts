import { PartialType } from '@nestjs/swagger';
import { CreateMeasurementUnitDto } from './create-units.measurement.dto.js';

export class UpdateMeasurementUnitDto extends PartialType(CreateMeasurementUnitDto) {}
