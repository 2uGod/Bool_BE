# BOOL Backend API 명세서

## 개요
BOOL은 AI 기반 화재 감지 및 신고 시스템입니다. 사용자는 이미지를 업로드하여 화재를 감지하고, 소방서는 신고를 관리할 수 있습니다.

## 기본 정보
- **Base URL**: `http://localhost:3000/api`
- **Swagger UI**: `http://localhost:3000/api-docs`
- **인증 방식**: JWT Bearer Token

## 인증
대부분의 API는 JWT 토큰이 필요합니다. 로그인 후 받은 토큰을 헤더에 포함해야 합니다.
```
Authorization: Bearer {token}
```

---

## 1. 인증 API (Auth)

### 1.1 일반 사용자 회원가입
- **Endpoint**: `POST /api/auth/register`
- **인증**: 불필요
- **설명**: 일반 사용자 계정 생성

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "홍길동",
  "phone": "010-1234-5678",
  "address": "서울시 강남구",
  "locationConsent": true,
  "cameraConsent": true,
  "notificationConsent": true
}
```

**Response (201):**
```json
{
  "message": "회원가입이 완료되었습니다",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동"
  }
}
```

---

### 1.2 일반 사용자 로그인
- **Endpoint**: `POST /api/auth/login`
- **인증**: 불필요
- **설명**: 일반 사용자 로그인 및 JWT 토큰 발급

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동",
    "rank": "소방사"
  }
}
```

---

### 1.3 소방서 회원가입
- **Endpoint**: `POST /api/auth/station/register`
- **인증**: 불필요
- **설명**: 소방서 계정 생성 (@fire.go.kr 도메인만 허용)

**Request Body:**
```json
{
  "stationCode": "FS-001",
  "stationName": "서울중앙소방서",
  "email": "station@fire.go.kr",
  "password": "password123",
  "jurisdiction": "서울시 중구"
}
```

**Response (201):**
```json
{
  "message": "소방서 회원가입이 완료되었습니다",
  "station": {
    "id": 1,
    "stationCode": "FS-001",
    "stationName": "서울중앙소방서"
  }
}
```

---

### 1.4 소방서 로그인
- **Endpoint**: `POST /api/auth/station/login`
- **인증**: 불필요
- **설명**: 소방서 로그인 및 JWT 토큰 발급

**Request Body:**
```json
{
  "email": "station@fire.go.kr",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "station": {
    "id": 1,
    "stationCode": "FS-001",
    "stationName": "서울중앙소방서"
  }
}
```

---

### 1.5 이메일 찾기
- **Endpoint**: `POST /api/auth/find-email`
- **인증**: 불필요
- **설명**: 이름과 전화번호로 이메일 찾기

**Request Body:**
```json
{
  "name": "홍길동",
  "phone": "010-1234-5678"
}
```

**Response (200):**
```json
{
  "email": "us***@example.com"
}
```

---

### 1.6 비밀번호 재설정
- **Endpoint**: `POST /api/auth/reset-password`
- **인증**: 불필요
- **설명**: 이메일과 전화번호 확인 후 비밀번호 재설정

**Request Body:**
```json
{
  "email": "user@example.com",
  "phone": "010-1234-5678",
  "newPassword": "newPassword123"
}
```

**Response (200):**
```json
{
  "message": "비밀번호가 재설정되었습니다"
}
```

---

## 2. 사용자 API (Users)

모든 사용자 API는 JWT 인증이 필요합니다.

### 2.1 프로필 조회
- **Endpoint**: `GET /api/users/profile`
- **인증**: JWT 필요
- **설명**: 로그인한 사용자의 프로필 정보 조회

**Response (200):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "홍길동",
  "phone": "010-1234-5678",
  "address": "서울시 강남구",
  "rank": "소방사",
  "rankPoints": 150,
  "locationConsent": true,
  "cameraConsent": true,
  "notificationConsent": true,
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

---

### 2.2 프로필 수정
- **Endpoint**: `PATCH /api/users/profile`
- **인증**: JWT 필요
- **설명**: 사용자 프로필 정보 수정 (일부 필드만 수정 가능)

**Request Body:**
```json
{
  "name": "김철수",
  "phone": "010-9876-5432",
  "address": "서울시 서초구",
  "locationConsent": false
}
```

**Response (200):**
```json
{
  "message": "프로필이 업데이트되었습니다",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "김철수",
    "phone": "010-9876-5432",
    "address": "서울시 서초구",
    "rank": "소방사",
    "rankPoints": 150
  }
}
```

---

### 2.3 비밀번호 변경
- **Endpoint**: `POST /api/users/password`
- **인증**: JWT 필요
- **설명**: 현재 비밀번호 확인 후 새 비밀번호로 변경

**Request Body:**
```json
{
  "currentPassword": "currentPassword123",
  "newPassword": "newPassword123"
}
```

**Response (200):**
```json
{
  "message": "비밀번호가 변경되었습니다"
}
```

---

### 2.4 회원 탈퇴
- **Endpoint**: `DELETE /api/users/deactivate`
- **인증**: JWT 필요
- **설명**: 비밀번호 확인 후 계정 비활성화

**Request Body:**
```json
{
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "회원 탈퇴가 완료되었습니다"
}
```

---

### 2.5 랭크 정보 조회
- **Endpoint**: `GET /api/users/rank`
- **인증**: JWT 필요
- **설명**: 사용자의 랭크 정보 및 다음 등급까지 필요한 포인트 조회

**Response (200):**
```json
{
  "currentRank": "소방사",
  "currentPoints": 150,
  "nextRank": "소방교",
  "pointsToNextRank": 50,
  "allRanks": [
    { "name": "소방총감", "minPoints": 7500 },
    { "name": "소방감", "minPoints": 5500 },
    { "name": "소방정감", "minPoints": 4000 },
    { "name": "소방정", "minPoints": 3000 },
    { "name": "소방준감", "minPoints": 2200 },
    { "name": "소방령", "minPoints": 1500 },
    { "name": "소방경", "minPoints": 1000 },
    { "name": "소방위", "minPoints": 600 },
    { "name": "소방장", "minPoints": 300 },
    { "name": "소방교", "minPoints": 100 },
    { "name": "소방사", "minPoints": 0 }
  ]
}
```

---

## 3. 화재 신고 API (Reports)

### 3.1 화재 감지 (이미지 업로드)
- **Endpoint**: `POST /api/reports/detect`
- **인증**: JWT 필요
- **Content-Type**: `multipart/form-data`
- **설명**: 이미지를 업로드하여 AI로 화재 감지. 화재가 감지되면 자동으로 DB에 저장되고 포인트 적립

**Request (Form Data):**
```
file: [이미지 파일]
latitude: 37.5665
longitude: 126.9780
address: "서울시 중구 명동"
humidity: 65
windDirection: "북동"
windSpeed: 3.5
```

**Response (200):**
```json
{
  "status": "wildfire",
  "has_fire": true,
  "has_smoke": true,
  "confidence": 0.92,
  "boxes": [
    {
      "class": "fire",
      "confidence": 0.95,
      "bbox": [100, 200, 300, 400]
    }
  ],
  "scene_analysis": {
    "location_type": "forest",
    "weather_risk": "high",
    "vegetation_density": "dense"
  },
  "annotated_image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "timestamp": "2025-01-01T12:00:00.000Z",
  "points_earned": 50,
  "new_rank": "소방교",
  "report_id": 123
}
```

---

### 3.2 내 신고 목록 조회
- **Endpoint**: `GET /api/reports/my`
- **인증**: JWT 필요
- **설명**: 로그인한 사용자가 신고한 화재 목록 조회

**Response (200):**
```json
{
  "reports": [
    {
      "id": 123,
      "fire_type": "wildfire",
      "confidence": 0.92,
      "address": "서울시 중구 명동",
      "status": "pending",
      "transmission_status": "success",
      "created_at": "2025-01-01T12:00:00.000Z",
      "annotated_image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
    }
  ]
}
```

---

### 3.3 신고 상세 조회
- **Endpoint**: `GET /api/reports/:id`
- **인증**: JWT 필요
- **설명**: 특정 화재 신고의 상세 정보 조회

**Response (200):**
```json
{
  "id": 123,
  "fire_type": "wildfire",
  "confidence": 0.92,
  "address": "서울시 중구 명동",
  "latitude": 37.5665,
  "longitude": 126.9780,
  "has_fire": true,
  "has_smoke": true,
  "humidity": 65,
  "wind_direction": "북동",
  "wind_speed": 3.5,
  "status": "pending",
  "transmission_status": "success",
  "original_image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "annotated_image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "created_at": "2025-01-01T12:00:00.000Z"
}
```

---

## 4. 소방서 API (Station)

모든 소방서 API는 소방서 계정의 JWT 인증이 필요합니다.

### 4.1 모든 신고 조회
- **Endpoint**: `GET /api/station/reports`
- **Query Parameters**:
  - `status` (optional): `pending`, `dispatched`, `resolved` 중 하나
- **인증**: JWT 필요 (소방서 계정)
- **설명**: 모든 화재 신고 조회, 상태별 필터링 가능

**Response (200):**
```json
{
  "reports": [
    {
      "id": 123,
      "user_id": 1,
      "user_name": "홍길동",
      "user_phone": "010-1234-5678",
      "fire_type": "wildfire",
      "confidence": 0.92,
      "address": "서울시 중구 명동",
      "latitude": 37.5665,
      "longitude": 126.9780,
      "has_fire": true,
      "has_smoke": true,
      "status": "pending",
      "transmission_status": "success",
      "created_at": "2025-01-01T12:00:00.000Z",
      "annotated_image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
    }
  ]
}
```

---

### 4.2 신고 상태 업데이트
- **Endpoint**: `PATCH /api/station/reports/:id/status`
- **인증**: JWT 필요 (소방서 계정)
- **설명**: 화재 신고의 처리 상태 업데이트

**Request Body:**
```json
{
  "status": "dispatched"
}
```

**Response (200):**
```json
{
  "message": "신고 상태가 업데이트되었습니다",
  "report_id": 123,
  "new_status": "dispatched"
}
```

---

### 4.3 통계 조회
- **Endpoint**: `GET /api/station/statistics`
- **인증**: JWT 필요 (소방서 계정)
- **설명**: 화재 신고 통계 정보 조회

**Response (200):**
```json
{
  "total_reports": 150,
  "by_fire_type": {
    "wildfire": 80,
    "urban_fire": 70
  },
  "by_status": {
    "pending": 20,
    "dispatched": 30,
    "resolved": 100
  }
}
```

---

## 에러 응답

모든 API는 에러 발생 시 다음과 같은 형식으로 응답합니다:

**400 Bad Request:**
```json
{
  "statusCode": 400,
  "message": "잘못된 요청입니다",
  "error": "Bad Request"
}
```

**401 Unauthorized:**
```json
{
  "statusCode": 401,
  "message": "인증이 필요합니다",
  "error": "Unauthorized"
}
```

**404 Not Found:**
```json
{
  "statusCode": 404,
  "message": "리소스를 찾을 수 없습니다",
  "error": "Not Found"
}
```

**500 Internal Server Error:**
```json
{
  "statusCode": 500,
  "message": "서버 오류가 발생했습니다",
  "error": "Internal Server Error"
}
```

---

## 등급 시스템

화재 신고 시 신뢰도에 따라 포인트가 적립되며, 포인트에 따라 등급이 상승합니다.

### 포인트 계산 공식
```
포인트 = Math.floor(신뢰도 * 100)
예: 신뢰도 0.92 → 92점
```

### 등급표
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

---

## 데이터베이스 스키마

### User (사용자)
- `id`: 고유 ID
- `email`: 이메일 (unique)
- `password`: 암호화된 비밀번호
- `name`: 이름
- `phone`: 전화번호
- `address`: 주소
- `rank`: 등급
- `rankPoints`: 포인트
- `locationConsent`: 위치 정보 동의
- `cameraConsent`: 카메라 사용 동의
- `notificationConsent`: 알림 수신 동의
- `isActive`: 활성 상태
- `createdAt`: 생성일

### FireStation (소방서)
- `id`: 고유 ID
- `stationCode`: 소방서 코드 (unique)
- `stationName`: 소방서 이름
- `email`: 이메일 (unique)
- `password`: 암호화된 비밀번호
- `jurisdiction`: 관할 구역
- `createdAt`: 생성일

### FireReport (화재 신고)
- `id`: 고유 ID
- `userId`: 신고자 ID
- `latitude`: 위도
- `longitude`: 경도
- `address`: 주소
- `fireType`: 화재 유형 (wildfire, urban_fire)
- `confidence`: 신뢰도
- `hasFire`: 화재 감지 여부
- `hasSmoke`: 연기 감지 여부
- `originalImage`: 원본 이미지 (base64)
- `annotatedImage`: 분석 이미지 (base64)
- `humidity`: 습도
- `windDirection`: 풍향
- `windSpeed`: 풍속
- `status`: 처리 상태 (pending, dispatched, resolved)
- `transmissionStatus`: 전송 상태 (success, failed)
- `createdAt`: 생성일

---

## 개발 환경 설정

### 환경 변수 (.env)
```env
PORT=3000
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=password
DATABASE_NAME=bool_db
JWT_SECRET=your-secret-key
AI_SERVER_URL=http://localhost:5000
```

### 서버 실행
```bash
# 개발 모드
npm run start:dev

# 프로덕션 빌드
npm run build
npm run start:prod
```

### Swagger 접속
서버 실행 후 브라우저에서 접속:
```
http://localhost:3000/api-docs
```

---

## 버전 이력
- **v1.0** (2025-01-01): 초기 릴리스
  - 사용자 인증 및 프로필 관리
  - 화재 감지 및 신고 기능
  - 소방서 관리 기능
  - 등급 시스템

---

## 라이센스
UNLICENSED
