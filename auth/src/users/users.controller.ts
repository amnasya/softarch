import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id/profile')
  @ApiParam({ name: 'id', type: String, description: 'User ID.' })
  @ApiOkResponse({ description: 'User profile returned successfully.' })
  @ApiNotFoundResponse({ description: 'User profile was not found.' })
  getProfile(@Param('id') id: string) {
    return this.usersService.getProfile(id);
  }
}