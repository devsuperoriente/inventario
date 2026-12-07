import { PartialType } from '@nestjs/swagger';
import { CreateMovementTypeDto } from './create-type.movement.dto.js';

export class UpdateMovementTypeDto extends PartialType(CreateMovementTypeDto) {}
