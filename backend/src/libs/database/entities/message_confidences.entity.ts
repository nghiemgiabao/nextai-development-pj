import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Message } from './messages.entity';

@Entity('message_confidences')
@Index(['messageId'])
export class MessageConfidence {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Message, (message) => message.confidences, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'messageId' })
  message: Message;

  @Column({ type: 'int', nullable: false })
  messageId: number;

  @Column({ type: 'text', nullable: true })
  qdrantRecordId: string;

  @Column({ type: 'float', nullable: true })
  confidenceScore: number;

  @Column({ type: 'int', nullable: true, default: 1 })
  rank: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  source: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @Column({ type: 'text', nullable: true })
  text: string;

  @Column({ type: 'text', nullable: true })
  section: string;

  @CreateDateColumn()
  createdAt: Date;
}
