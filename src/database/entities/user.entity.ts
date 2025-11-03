import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { FireReport } from './fire-report.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  address: string;

  @Column({ default: '소방사' })
  rank: string;

  @Column({ default: 0 })
  rankPoints: number;

  @Column({ default: true })
  isActive: boolean;

  // 동의 항목
  @Column({ default: false })
  locationConsent: boolean;

  @Column({ default: false })
  cameraConsent: boolean;

  @Column({ default: false })
  notificationConsent: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => FireReport, (report) => report.user)
  reports: FireReport[];
}
