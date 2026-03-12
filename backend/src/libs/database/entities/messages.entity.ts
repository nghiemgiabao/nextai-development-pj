import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Conversation } from './conversation.entity';
import { User } from './user.entity';
import { MessageConfidence } from './message_confidences.entity';

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  FILE = 'file',
  LOCATION = 'location',
  STICKER = 'sticker',
}

@Entity('messages')
@Index(['conversationId', 'createdAt'])
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  zaloMessageId: string;

  @ManyToOne(() => Conversation, (conversation) => conversation.messages)
  @JoinColumn({ name: 'conversationId' })
  conversation: Conversation;

  @Column({ type: 'int', nullable: false })
  conversationId: number;

  @ManyToOne(() => User, (user) => user.messages)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int', nullable: true })
  userId: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  replyToken: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  sender: string;

  @Column({ type: 'text', nullable: true })
  content: string | null;

  @Column({ type: 'enum', enum: MessageType, nullable: false })
  type: MessageType;

  @Column({ type: 'varchar', length: 50, nullable: true })
  language: string;

  @OneToMany(() => MessageConfidence, (confidence) => confidence.message, {
    cascade: true,
  })
  confidences: MessageConfidence[];

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ type: 'boolean', default: false })
  isEscalateMessage: boolean;

  @Column({ type: 'varchar', nullable: true })
  escalateInfo: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
