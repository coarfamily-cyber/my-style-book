# Coar Family Studio — 모바일 우선 PWA 설치 및 앱 빌드 가이드

본 패키지는 **Coar Family 스튜디오 워크스페이스 데모**(6개 탭 전체)를 iOS/Android 홈 화면에 설치 가능한 **PWA(Progressive Web App)**로 패키징한 번들입니다.

> **참고**: 본 샌드박스 환경에서는 네이티브 앱 스토어 바이너리(`.apk`, `.aab`, `.ipa`)를 직접 컴파일할 수 없으며, 아래 명령을 로컬 PC(Android Studio / Xcode)에서 실행해 빌드합니다.

## 1) Firebase Hosting에 3명령으로 배포하기
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # public 폴더를 현재 압축 해제한 경로(.)로 지정
firebase deploy --only hosting
```

## 2) iOS / Android 홈 화면에 바로 설치 (PWA)
- **iOS (Safari)**: 배포된 `https://...` URL 접속 → 하단 공유 버튼 → **`홈 화면에 추가`**
- **Android (Chrome)**: 배포된 `https://...` URL 접속 → 메뉴(⋮) → **`앱 설치` 또는 `홈 화면에 추가`**

## 3) 네이티브 앱 빌드 (선택: Capacitor)
```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios
npx cap sync
npx cap open android   # Android Studio에서 .apk / .aab 빌드
npx cap open ios       # macOS Xcode에서 .ipa 빌드 및 TestFlight 배포
```

## 포함 파일
- `index.html`: 모바일 우선 하단 내비게이션 바 + Safe-Area 대응 6탭 앱 셸
- `manifest.json`: PWA 메타데이터 (`Coar Studio`, standalone 모드)
- `sw.js`: 오프라인 앱 셸 캐시 및 `offline.html` 폴백 서비스 워커
- `offline.html`: 오프라인 안내 화면
- `icons/`: `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`
- `capacitor.config.json`: Capacitor 네이티브 래핑 설정
