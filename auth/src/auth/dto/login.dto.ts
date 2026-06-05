import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'runner@example.com',
    description: 'Registered email address.',
  })
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Str0ngPassword!',
    description: 'Account password.',
  })
  @IsString()
  @IsNotEmpty()
  password!: string;
}