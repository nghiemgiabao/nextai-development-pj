import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('rag_chunks')
@Index(['vectorId'], { unique: true })
@Index(['docId'])
export class RagChunk {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  vectorId: string;

  @Column({ type: 'varchar', length: 255 })
  docId: string;

  @Column({ type: 'varchar', length: 255 })
  source: string;

  @Column({ type: 'text' })
  section: string;

  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  category: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  lang: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  checksum: string;

  @Column({ type: 'text', nullable: true })
  keywords: string;

  @Column({ type: 'boolean', default: false })
  faqEscalation: boolean;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
