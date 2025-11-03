import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('fire_reports')
export class FireReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  // 위치 정보
  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Column()
  address: string;

  // 화재 정보
  @Column()
  fireType: string; // wildfire, urban_fire, no_fire

  @Column('decimal', { precision: 5, scale: 2 })
  confidence: number;

  @Column()
  hasFire: boolean;

  @Column()
  hasSmoke: boolean;

  // 이미지 (base64)
  @Column('text', { nullable: true })
  originalImage: string;

  @Column('text', { nullable: true })
  annotatedImage: string;

  // AI 분석 결과
  @Column('json', { nullable: true })
  boxes: any; // Array of detection boxes

  @Column('json', { nullable: true })
  sceneAnalysis: any; // Scene analysis data

  // 날씨 정보
  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  humidity: number;

  @Column({ nullable: true })
  windDirection: string;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  windSpeed: number;

  // 상태 관리
  @Column({ default: 'pending' })
  status: string; // pending, dispatched, resolved

  @Column({ default: 'success' })
  transmissionStatus: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.reports)
  @JoinColumn({ name: 'userId' })
  user: User;
}
