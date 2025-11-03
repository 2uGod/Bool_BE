# BOOL Backend

## Description

BOOL은 AI 기반 화재 감지 및 신고 시스템의 백엔드 서버입니다. NestJS 프레임워크를 사용하여 구축되었으며, 사용자가 이미지를 업로드하면 AI 서버와 통신하여 화재를 감지하고 신고를 관리합니다.

## Features

- **사용자 인증**: JWT 기반 인증 시스템
- **화재 감지**: AI 서버와 연동하여 이미지 기반 화재 감지
- **신고 관리**: 화재 신고 생성, 조회, 상태 업데이트
- **등급 시스템**: 신고 신뢰도에 따른 포인트 및 등급 관리
- **소방서 대시보드**: 소방서 전용 신고 관리 및 통계
- **API 문서**: Swagger UI를 통한 인터랙티브 API 문서

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL + TypeORM
- **Authentication**: JWT (passport-jwt)
- **Validation**: class-validator, class-transformer
- **API Documentation**: Swagger (OpenAPI)
- **File Upload**: Multer

## Installation

```bash
npm install
```

## Environment Setup

`.env` 파일을 생성하고 다음 환경 변수를 설정하세요:

```env
PORT=3000
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your-password
DATABASE_NAME=bool_db
JWT_SECRET=your-secret-key
AI_SERVER_URL=http://localhost:5000
```

## Running the app

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run start:prod
```

서버 실행 후 다음 URL에 접속할 수 있습니다:
- **API Base URL**: `http://localhost:3000/api`
- **Swagger UI**: `http://localhost:3000/api-docs`

## API Documentation

### Swagger UI
서버 실행 후 브라우저에서 `http://localhost:3000/api-docs`에 접속하면 인터랙티브한 API 문서를 확인하고 테스트할 수 있습니다.

### API 명세서
자세한 API 명세는 [API_SPECIFICATION.md](./API_SPECIFICATION.md) 파일을 참고하세요.

### API 카테고리
- **Auth**: 사용자/소방서 회원가입, 로그인, 비밀번호 관리
- **Users**: 프로필 조회/수정, 비밀번호 변경, 랭크 조회
- **Reports**: 화재 감지, 신고 조회
- **Station**: 소방서용 신고 관리 및 통계

## Project Structure

```
src/
├── auth/                 # 인증 모듈 (회원가입, 로그인)
│   ├── dto/             # 인증 관련 DTO
│   ├── guards/          # JWT, Station Auth Guards
│   └── strategies/      # JWT Strategy
├── users/               # 사용자 모듈
│   └── dto/            # 사용자 관련 DTO
├── reports/            # 화재 신고 모듈
│   └── dto/            # 신고 관련 DTO
├── fire-stations/      # 소방서 모듈
│   └── dto/            # 소방서 관련 DTO
├── ai-service/         # AI 서버 연동 모듈
├── database/           # 데이터베이스 설정
│   └── entities/       # TypeORM 엔티티
├── common/             # 공통 모듈 (데코레이터, 필터 등)
├── app.module.ts       # 루트 모듈
└── main.ts             # 진입점 (Swagger 설정 포함)
```

## Test

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

## Database Schema

### User (사용자)
일반 사용자 정보 및 등급 관리

### FireStation (소방서)
소방서 정보 및 관할 구역

### FireReport (화재 신고)
화재 감지 및 신고 정보, AI 분석 결과

## Rank System

화재 신고 시 AI 신뢰도에 따라 포인트가 적립되며, 누적 포인트에 따라 등급이 상승합니다.

| 등급 | 필요 포인트 |
|------|------------|
| 소방총감 | 7,500 |
| 소방감 | 5,500 |
| 소방정감 | 4,000 |
| 소방정 | 3,000 |
| 소방준감 | 2,200 |
| 소방령 | 1,500 |
| 소방경 | 1,000 |
| 소방위 | 600 |
| 소방장 | 300 |
| 소방교 | 100 |
| 소방사 | 0 |

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
