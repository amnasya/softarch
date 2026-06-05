import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'AtSymbolRule', async: false })
export class AtSymbolRuleConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    const atCount = value.split('@').length - 1;
    if (atCount !== 1) return false;
    if (!value.includes('.')) return false;
    const atIndex = value.indexOf('@');
    const dotIndex = value.indexOf('.');
    if (Math.abs(atIndex - dotIndex) === 1) return false;
    return true;
  }

  defaultMessage(): string {
    return 'Email must contain exactly one "@" character, at least one ".", and "@" and "." cannot be adjacent.';
  }
}

export function AtSymbolRule(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: AtSymbolRuleConstraint,
    });
  };
}

@ValidatorConstraint({ name: 'PasswordStrengthRule', async: false })
export class PasswordStrengthRuleConstraint
  implements ValidatorConstraintInterface
{
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    if (value.length < 8 || value.length > 40) return false;

    let hasUpper = false;
    let hasLower = false;
    let hasDigit = false;
    let hasSpecial = false;

    const specialChars = [
      '!',
      '@',
      '#',
      '$',
      '%',
      '^',
      '&',
      '*',
      '(',
      ')',
      '_',
      '+',
      '-',
      '=',
      '[',
      ']',
      '{',
      '}',
      ';',
      "'",
      ':',
      '"',
      '\\',
      '|',
      ',',
      '.',
      '<',
      '>',
      '/',
      '?',
    ];

    for (const ch of value) {
      if (ch >= 'A' && ch <= 'Z') hasUpper = true;
      else if (ch >= 'a' && ch <= 'z') hasLower = true;
      else if (ch >= '0' && ch <= '9') hasDigit = true;
      else if (specialChars.includes(ch)) hasSpecial = true;
    }

    return hasUpper && hasLower && hasDigit && hasSpecial;
  }

  defaultMessage(): string {
    return 'Password must contain uppercase, lowercase, number, and special character.';
  }
}

export function PasswordStrengthRule(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: PasswordStrengthRuleConstraint,
    });
  };
}

export class RegisterDto {
  @ApiProperty({
    example: 'speedrunner01',
    description: 'Unique username for the new account.',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  @MaxLength(40)
  username!: string;

  @ApiProperty({
    example: 'runner@example.com',
    description: 'Unique email address used for login.',
  })
  @IsString()
  @IsNotEmpty()
  @IsEmail({}, { message: 'Invalid email format.' })
  @AtSymbolRule()
  email!: string;

  @ApiProperty({
    example: 'Indonesia',
    description: 'User country of origin.',
  })
  @IsString()
  @IsNotEmpty()
  country!: string;

  @ApiProperty({
    example: 'Str0ngPassword!',
    minLength: 8,
    maxLength: 40,
    description:
      'Password must contain uppercase, lowercase, number, and special character.',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(40)
  @PasswordStrengthRule()
  password!: string;
}
