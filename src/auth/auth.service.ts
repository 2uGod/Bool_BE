import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { FireStationsService } from '../fire-stations/fire-stations.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { StationRegisterDto } from './dto/station-register.dto';
import { FindEmailDto } from './dto/find-email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private fireStationsService: FireStationsService,
    private jwtService: JwtService,
  ) {}

  // 사용자 회원가입
  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create(registerDto);

    const payload = { sub: user.id, email: user.email, type: 'user' };
    const accessToken = this.jwtService.sign(payload);

    return {
      message: '회원가입 성공',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        rank: user.rank,
      },
      access_token: accessToken,
    };
  }

  // 사용자 로그인
  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 잘못되었습니다');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      user,
      loginDto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 잘못되었습니다');
    }

    const payload = { sub: user.id, email: user.email, type: 'user' };
    const accessToken = this.jwtService.sign(payload);

    return {
      message: '로그인 성공',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        rank: user.rank,
        rank_points: user.rankPoints,
      },
      access_token: accessToken,
    };
  }

  // 소방서 등록
  async stationRegister(stationRegisterDto: StationRegisterDto) {
    const station = await this.fireStationsService.create(stationRegisterDto);

    const payload = { sub: station.id, email: station.email, type: 'station' };
    const accessToken = this.jwtService.sign(payload);

    return {
      message: '소방서 등록 완료',
      station: {
        id: station.id,
        station_name: station.stationName,
        email: station.email,
      },
      access_token: accessToken,
    };
  }

  // 소방서 로그인
  async stationLogin(loginDto: LoginDto) {
    const station = await this.fireStationsService.findByEmail(loginDto.email);

    if (!station) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 잘못되었습니다');
    }

    const isPasswordValid = await this.fireStationsService.validatePassword(
      station,
      loginDto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('이메일 또는 비밀번호가 잘못되었습니다');
    }

    const payload = { sub: station.id, email: station.email, type: 'station' };
    const accessToken = this.jwtService.sign(payload);

    return {
      message: '로그인 성공',
      station: {
        id: station.id,
        station_name: station.stationName,
        email: station.email,
        jurisdiction: station.jurisdiction,
      },
      access_token: accessToken,
    };
  }

  // 이메일 찾기
  async findEmail(findEmailDto: FindEmailDto) {
    const user = await this.usersService.findByNameAndPhone(
      findEmailDto.name,
      findEmailDto.phone,
    );

    if (!user) {
      throw new NotFoundException('일치하는 사용자를 찾을 수 없습니다');
    }

    // 이메일 일부 마스킹
    const email = user.email;
    const [localPart, domain] = email.split('@');
    const maskedEmail = `${localPart.substring(0, 3)}***@${domain}`;

    return {
      message: 'Email found',
      email: maskedEmail,
    };
  }

  // 비밀번호 재설정
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const user = await this.usersService.findByEmail(resetPasswordDto.email);

    if (!user) {
      throw new NotFoundException('일치하는 사용자를 찾을 수 없습니다');
    }

    if (user.phone !== resetPasswordDto.phone) {
      throw new UnauthorizedException('전화번호가 일치하지 않습니다');
    }

    await this.usersService.updatePassword(user.id, resetPasswordDto.newPassword);

    return {
      message: 'Password reset successful',
    };
  }
}
