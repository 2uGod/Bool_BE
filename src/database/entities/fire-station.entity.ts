import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('fire_stations')
export class FireStation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  stationCode: string;

  @Column()
  stationName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  jurisdiction: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
