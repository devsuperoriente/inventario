import { PartialType } from '@nestjs/swagger';
import { CreateFinishedBatchDto } from './create-finished.batch.dto.js';

export class UpdateFinishedBatchDto extends PartialType(CreateFinishedBatchDto) {}
