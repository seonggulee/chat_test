import { Message } from "../types/index";

export class MessageStore {
  private messages: Message[] = [];
  private messageCounter: number = 0;

  /**
   * Add a new message to the conversation history
   * @param role "user" or "assistant"
   * @param content Message text
   * @returns The added message object
   */
  addMessage(role: "user" | "assistant", content: string): Message {
    const message: Message = {
      id: this.generateId(),
      role,
      content,
      timestamp: Date.now(),
    };
    this.messages.push(message);
    return message;
  }

  /**
   * Get all messages in conversation history
   */
  getMessages(): Message[] {
    return [...this.messages]; // Return copy to prevent external mutation
  }

  /**
   * Get messages in API format (for sending to Claude)
   */
  getMessagesForApi(): Array<{ role: "user" | "assistant"; content: string }> {
    return this.messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
  }

  /**
   * Clear all messages from history
   */
  clearMessages(): void {
    this.messages = [];
    this.messageCounter = 0;
  }

  /**
   * Get count of messages
   */
  getMessageCount(): number {
    return this.messages.length;
  }

  /**
   * Generate unique message ID
   * @private
   */
  private generateId(): string {
    return `msg_${++this.messageCounter}_${Date.now()}`;
  }
}
