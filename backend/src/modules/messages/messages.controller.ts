import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Messages')
@Controller('messages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Get('conversations')
  @ApiOperation({ summary: 'Get user conversations' })
  getConversations(@CurrentUser('sub') userId: string) {
    return this.messagesService.getConversations(userId);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get conversation messages' })
  getMessages(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.messagesService.getMessages(id, userId);
  }

  @Post('send')
  @ApiOperation({ summary: 'Send a message' })
  sendMessage(
    @CurrentUser('sub') userId: string,
    @Body() body: { recipientId: string; content: string },
  ) {
    return this.messagesService.sendMessage(userId, body.recipientId, body.content);
  }
}
