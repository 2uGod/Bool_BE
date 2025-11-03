import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { StationRegisterDto } from './dto/station-register.dto';
import { FindEmailDto } from './dto/find-email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: '일반 사용자 회원가입' })
  @ApiResponse({ status: 201, description: '회원가입 성공' })
  @ApiResponse({ status: 400, description: '잘못된 요청' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ summary: '일반 사용자 로그인' })
  @ApiResponse({ status: 200, description: '로그인 성공, JWT 토큰 반환' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('station/register')
  @ApiOperation({ summary: '소방서 회원가입' })
  @ApiResponse({ status: 201, description: '소방서 회원가입 성공' })
  @ApiResponse({ status: 400, description: '잘못된 요청' })
  async stationRegister(@Body() stationRegisterDto: StationRegisterDto) {
    return this.authService.stationRegister(stationRegisterDto);
  }

  @Post('station/login')
  @ApiOperation({ summary: '소방서 로그인' })
  @ApiResponse({ status: 200, description: '로그인 성공, JWT 토큰 반환' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  async stationLogin(@Body() loginDto: LoginDto) {
    return this.authService.stationLogin(loginDto);
  }

  @Post('find-email')
  @ApiOperation({ summary: '이메일 찾기' })
  @ApiResponse({ status: 200, description: '이메일 찾기 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async findEmail(@Body() findEmailDto: FindEmailDto) {
    return this.authService.findEmail(findEmailDto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: '비밀번호 재설정' })
  @ApiResponse({ status: 200, description: '비밀번호 재설정 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }
}
