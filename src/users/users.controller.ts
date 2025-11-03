import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeactivateDto } from './dto/deactivate.dto';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: '사용자 프로필 조회' })
  @ApiResponse({ status: 200, description: '프로필 조회 성공' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  async getProfile(@CurrentUser() user: any) {
    const profile = await this.usersService.findById(user.userId);

    if (!profile) {
      throw new BadRequestException('사용자를 찾을 수 없습니다');
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      phone: profile.phone,
      address: profile.address,
      rank: profile.rank,
      rankPoints: profile.rankPoints,
      locationConsent: profile.locationConsent,
      cameraConsent: profile.cameraConsent,
      notificationConsent: profile.notificationConsent,
      createdAt: profile.createdAt,
    };
  }

  @Patch('profile')
  @ApiOperation({ summary: '사용자 프로필 수정' })
  @ApiResponse({ status: 200, description: '프로필 수정 성공' })
  @ApiResponse({ status: 400, description: '잘못된 요청' })
  async updateProfile(
    @CurrentUser() user: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const profile = await this.usersService.findById(user.userId);

    if (!profile) {
      throw new BadRequestException('사용자를 찾을 수 없습니다');
    }

    // 업데이트할 필드만 적용
    if (updateProfileDto.name) profile.name = updateProfileDto.name;
    if (updateProfileDto.phone) profile.phone = updateProfileDto.phone;
    if (updateProfileDto.address !== undefined)
      profile.address = updateProfileDto.address;
    if (updateProfileDto.locationConsent !== undefined)
      profile.locationConsent = updateProfileDto.locationConsent;
    if (updateProfileDto.cameraConsent !== undefined)
      profile.cameraConsent = updateProfileDto.cameraConsent;
    if (updateProfileDto.notificationConsent !== undefined)
      profile.notificationConsent = updateProfileDto.notificationConsent;

    await this.usersService.update(profile);

    return {
      message: '프로필이 업데이트되었습니다',
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        rank: profile.rank,
        rankPoints: profile.rankPoints,
      },
    };
  }

  @Post('password')
  @ApiOperation({ summary: '비밀번호 변경' })
  @ApiResponse({ status: 200, description: '비밀번호 변경 성공' })
  @ApiResponse({ status: 400, description: '현재 비밀번호 불일치' })
  async changePassword(
    @CurrentUser() user: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const profile = await this.usersService.findById(user.userId);

    if (!profile) {
      throw new BadRequestException('사용자를 찾을 수 없습니다');
    }

    // 현재 비밀번호 확인
    const isValid = await this.usersService.validatePassword(
      profile,
      changePasswordDto.currentPassword,
    );

    if (!isValid) {
      throw new BadRequestException('현재 비밀번호가 일치하지 않습니다');
    }

    // 새 비밀번호로 업데이트
    await this.usersService.updatePassword(
      user.userId,
      changePasswordDto.newPassword,
    );

    return {
      message: '비밀번호가 변경되었습니다',
    };
  }

  @Delete('deactivate')
  @ApiOperation({ summary: '회원 탈퇴' })
  @ApiResponse({ status: 200, description: '회원 탈퇴 성공' })
  @ApiResponse({ status: 400, description: '비밀번호 불일치' })
  async deactivate(
    @CurrentUser() user: any,
    @Body() deactivateDto: DeactivateDto,
  ) {
    const profile = await this.usersService.findById(user.userId);

    if (!profile) {
      throw new BadRequestException('사용자를 찾을 수 없습니다');
    }

    // 비밀번호 확인
    const isValid = await this.usersService.validatePassword(
      profile,
      deactivateDto.password,
    );

    if (!isValid) {
      throw new BadRequestException('비밀번호가 일치하지 않습니다');
    }

    // 계정 비활성화
    await this.usersService.deactivate(user.userId);

    return {
      message: '회원 탈퇴가 완료되었습니다',
    };
  }

  @Get('rank')
  @ApiOperation({ summary: '사용자 랭크 정보 조회' })
  @ApiResponse({ status: 200, description: '랭크 정보 조회 성공' })
  async getRank(@CurrentUser() user: any) {
    const profile = await this.usersService.findById(user.userId);

    if (!profile) {
      throw new BadRequestException('사용자를 찾을 수 없습니다');
    }

    // 등급 정보
    const ranks = [
      { name: '소방총감', minPoints: 7500 },
      { name: '소방감', minPoints: 5500 },
      { name: '소방정감', minPoints: 4000 },
      { name: '소방정', minPoints: 3000 },
      { name: '소방준감', minPoints: 2200 },
      { name: '소방령', minPoints: 1500 },
      { name: '소방경', minPoints: 1000 },
      { name: '소방위', minPoints: 600 },
      { name: '소방장', minPoints: 300 },
      { name: '소방교', minPoints: 100 },
      { name: '소방사', minPoints: 0 },
    ];

    // 다음 등급 찾기
    const currentRankIndex = ranks.findIndex((r) => r.name === profile.rank);
    const nextRank =
      currentRankIndex > 0 ? ranks[currentRankIndex - 1] : null;

    return {
      currentRank: profile.rank,
      currentPoints: profile.rankPoints,
      nextRank: nextRank ? nextRank.name : null,
      pointsToNextRank: nextRank
        ? nextRank.minPoints - profile.rankPoints
        : 0,
      allRanks: ranks,
    };
  }
}
