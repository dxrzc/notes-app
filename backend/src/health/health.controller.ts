import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
    @Get()
    @ApiOkResponse({ type: String, description: 'Health check' })
    getHealth(): string {
        return 'OK';
    }
}
