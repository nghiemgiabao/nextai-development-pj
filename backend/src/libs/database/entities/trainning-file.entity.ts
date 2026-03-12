import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum FileStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  FAILED = 'failed',
}

export enum FileType {
  WORD = 'word',
  EXCEL = 'excel',
  GOOGLE_SHEETS = 'google_sheets',
  TEXT = 'text',
  OTHER = 'other',
}

@Entity('training_files')
@Index(['uploadedBy', 'status'])
@Index(['createdAt'])
@Index(['fileType'])
export class TrainingFile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 500, nullable: false })
  fileName: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  @Index()
  filePath: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  mimeType: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: FileType.OTHER,
  })
  fileType: FileType;

  @Column({ type: 'bigint', nullable: false })
  fileSize: number;

  @Column({ type: 'varchar', length: 64, nullable: true })
  fileHash: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: FileStatus.UPLOADED,
  })
  status: FileStatus;

  @Column({ type: 'int', nullable: true })
  version: number;

  @Column({ type: 'int', nullable: true })
  uploadedBy: number;

  @Column({ type: 'int', nullable: true })
  vectorsUpserted: number;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @Column({ type: 'timestamp', nullable: true })
  processingStartedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  processingCompletedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  processedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  indexedAt: Date;
}
