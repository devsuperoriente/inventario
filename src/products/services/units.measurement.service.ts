import { BadRequestException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMeasurementUnitDto } from '../dto/create-units.measurement.dto.js';
import { UpdateMeasurementUnitDto } from '../dto/update-units.measurement.dto.js';
import { MeasurementUnit } from '../entities/units.measurement.entity.js';

@Injectable()
export class MeasurementUnitService {
  constructor(
    @InjectRepository(MeasurementUnit)
    private readonly measurementUnitRepository: Repository<MeasurementUnit>,
  ) {}

  findAll() {
    return this.measurementUnitRepository.find();
  }

  async findOne(id: number) {
    const unitsMeasurement = await this.measurementUnitRepository.findOne({ where: { id } });
    if (!unitsMeasurement) {
      throw new NotFoundException(`Units measurement with ID ${id} not found`);
    }
    return unitsMeasurement;
  }

  async create(createUnitsMeasurementDto: CreateMeasurementUnitDto) {
    try {
      return await this.measurementUnitRepository.save(createUnitsMeasurementDto);
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Error al crear la unidad de medida');
    }
  }

  async update(id: number, updateUnitsMeasurementDto: UpdateMeasurementUnitDto) {
    try {
      const unitsMeasurement = await this.findOne(id);
      const updatedUnitsMeasurement = this.measurementUnitRepository.merge(unitsMeasurement, updateUnitsMeasurementDto);
      return await this.measurementUnitRepository.save(updatedUnitsMeasurement);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
      throw new UnprocessableEntityException('Error al actualizar la unidad de medida');
    }
  }

  async remove(id: number) {
    const unitsMeasurement = await this.findOne(id);
    try {
      await this.measurementUnitRepository.remove(unitsMeasurement);
      return {
        success: true,
        message: 'Unidad de medida eliminada correctamente',
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
      throw new UnprocessableEntityException('Error al eliminar la unidad de medida');
    }
  }
}
