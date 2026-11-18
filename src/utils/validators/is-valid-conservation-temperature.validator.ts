import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

import { ConservationMethod } from '../../batchs/enums/conservation-method.enum.js';

@ValidatorConstraint({
  name: 'isValidConservationTemperature',
  async: false,
})
export class IsValidConservationTemperatureConstraint implements ValidatorConstraintInterface {
  validate(temperature: number, args: ValidationArguments): boolean {
    const object = args.object as {
      conservationMethod: ConservationMethod;
    };

    if (typeof temperature !== 'number' || !Number.isFinite(temperature)) {
      return false;
    }

    switch (object.conservationMethod) {
      case ConservationMethod.REFRIGERACION:
        return temperature >= 0 && temperature <= 4;

      case ConservationMethod.CONGELADO:
        return temperature <= -18;

      case ConservationMethod.AMBIENTE:
        return temperature >= 10;

      default:
        return false;
    }
  }

  defaultMessage(args: ValidationArguments): string {
    const object = args.object as {
      conservationMethod: ConservationMethod;
    };

    switch (object.conservationMethod) {
      case ConservationMethod.REFRIGERACION:
        return 'La temperatura para refrigeración debe estar entre 0 y 4 °C.';

      case ConservationMethod.CONGELADO:
        return 'La temperatura para congelación debe ser de -18 °C o inferior.';

      case ConservationMethod.AMBIENTE:
        return 'La temperatura para conservación a temperatura ambiente debe ser de 10 °C o superior.';

      default:
        return 'El método de conservación no es válido.';
    }
  }
}

export function IsValidConservationTemperature(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidConservationTemperatureConstraint,
    });
  };
}
