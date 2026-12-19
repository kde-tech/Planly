# to do planner 안드로이드 앱: 이어 가기 메모

대화가 요약되거나 끊겨도 이 파일만 읽으면 이어 갈 수 있게 적어 둔다.
**단계가 끝날 때마다 이 파일도 같이 고친다.** 비밀번호, 접근 코드, 위젯 키는 여기에 적지 않는다.

- 경로 표기: 이 파일에서 `<작업 폴더>`는 PC 사용자 폴더 아래의 `계획 관리 앱` 폴더를 뜻한다 (실제 전체 경로는 적지 않는다).
- 저장소: `<작업 폴더>\Planly` (옮기지 않는다). 1~4단계는 `android-app` 브랜치에서 만들었고, 커밋을 하나로 뭉쳐(squash) `main`에 합쳐 push했다 (2026-12-19). `android-app` 브랜치는 PC에만 둔다: 예전 커밋에 PC 경로가 있어서 **GitHub에 올리지 않는다.** 다음 작업은 `main`에서 새 브랜치를 만들어 한다.
- 웹 앱: https://todoplanner.pages.dev (Cloudflare Pages, 프로젝트 이름 `todoplanner`)
- 안드로이드 코드: 저장소의 `android/` 폴더, 패키지 `dev.todoplanner.app`
- 답변과 코드 안 안내 문구·주석은 늘 한국어

## 1. 지켜야 할 규칙

- **단계마다 멈춰서 결과를 한국어로 설명하고 확인을 받은 뒤 다음 단계로 간다.**
- 빌드 도구·내려받은 파일·APK·서명 키는 전부 `<작업 폴더>\android app` 안에만 둔다.
  이 폴더 밖에는 아무것도 설치하거나 저장하지 않는다. PC 전체 설정(환경 변수, PATH 등)도 바꾸지 않는다.
- 접근 코드, 위젯 키, 서명 키(keystore)와 그 비밀번호, APK는 저장소에 절대 넣지 않는다 (`.gitignore`에 있음).
- 서명 키 비밀번호는 화면에 출력하지 않는다. `signing.properties`에만 있고 사용자가 직접 열어 본다.
- 서명 키 폴더 이름은 `keystore(키 있음)`이다. 이름을 바꾸거나 파일을 옮기거나 새 keystore를 만들지 않는다.
  괄호·한글 때문에 오류가 나면 마음대로 바꾸지 말고 먼저 알린다.
- 경로(한글·띄어쓰기) 때문에 도구가 실패하면 다른 곳에 깔지 말고, 어떤 도구가 왜 실패했는지 알리고 답을 기다린다.
- 꼭 필요한 권한만 요청한다 (지금은 INTERNET 하나). 일반 HTTP는 막혀 있다.
- 서버 쪽은 바꿀 필요가 없으면 바꾸지 않는다.
- 빌드할 때마다 버전 번호를 올린다 (build.cmd가 자동으로 한다). 같은 서명 키로 계속 빌드해야 덮어 설치할 수 있다.
- 웹 앱(`src/app.html`)을 고치면 `build-windows.cmd`로 빌드하고 배포한다. 아이폰·PC의 기존 기능이 깨지지 않는지 확인한 뒤 배포한다.
- 커밋은 단계가 끝날 때, push는 전체가 끝났을 때. 커밋 끝줄: `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`
- OneDrive는 켜거나 쓰거나 권하지 않는다. 사용자 이메일은 외부 서비스에 보내지 않는다.

## 2. 빌드 방법과 경로 관련 결정

도구 폴더 `<작업 폴더>\android app`:

| 폴더 | 내용 |
|---|---|
| `jdk` | Temurin JDK 17 |
| `sdk` | Android SDK (platform-tools, platforms;android-35, build-tools;35.0.0, cmdline-tools), `sdk\.android-user` = Android 도구 사용자 설정 |
| `gradle` | GRADLE_USER_HOME (Gradle 8.9 배포본과 캐시) |
| `downloads` | 비어 있음 (설치에 쓴 원본은 2026-12-19에 지웠다. 빌드에는 필요 없다) |
| `apk` | 빌드된 APK: `todoplanner-1.0.N.apk`, `todoplanner-latest.apk` (1.0.8 이하는 2026-12-19에 지웠다) |
| `keystore(키 있음)` | `planly-release.jks` (alias `planly`), `signing.properties` |
| `preview` | PC 미리 보기 PNG (저장소에 올리지 않는다) |

- 빌드: `cmd /c "<작업 폴더>\Planly\android\build.cmd" --console=plain`
  - 환경 변수(JAVA_HOME, GRADLE_USER_HOME, ANDROID_PREFS_ROOT, PLANLY_SIGNING)는 그 창 안에서만 적용된다.
  - `version.properties`의 versionCode를 1 올리고(`versionName = 1.0.<code>`) `assembleRelease` 후 APK를 `android app\apk`에 복사한다.
  - 실패해도 버전 번호는 이미 올라가 있다 (4, 5가 그렇게 지나갔다. 문제없음).
- PC 미리 보기: `cmd /c "<작업 폴더>\Planly\android\preview.cmd" --console=plain` → `android app\preview`에 PNG. 버전 번호는 올리지 않는다.
- 경로 관련 결정
  - `android.overridePathCheck=true` (gradle.properties): 한글 경로를 거부하는 AGP 검사만 끈다 (사용자 승인 A안). 진짜 경로 오류가 나면 멈추고 알린다 (그때 B안 검토).
  - 빌드 때마다 나오는 `W aapt: ... Failed to stat file ... android.jar: Illegal byte sequence` 경고는 무해하다 (APK 확인함).
  - `--no-daemon`: Gradle 프로세스가 남으면 다음 빌드에서 `R.jar` 파일이 잠긴다.
  - `kotlin.compiler.execution.strategy=in-process`: Kotlin 데몬이 사용자 폴더(AppData)에 파일을 만들지 않게.
  - `ANDROID_PREFS_ROOT`만 쓴다. `ANDROID_USER_HOME`은 비운다 (둘 다 주면 AGP 오류, ANDROID_USER_HOME만 주면 사용자 폴더의 `.android`에 파일을 쓴다).
  - build.cmd의 검사는 `( )` 블록 대신 `goto`를 쓴다 (경로에 괄호가 있어서). 배치 파일은 CRLF, UTF-8, `chcp 65001`.
  - `local.properties`(sdk.dir, 저장소에 안 올림)는 한글을 `\uXXXX`로 적어 두었다.
- 서명 인증서 SHA-256: `e6135d167d5a7ab96d8451fa0fb37a89c2992747265dcaefdb8328bd7ea7b616` (1.0.2~1.0.9 모두 같음. 빌드 뒤 `apksigner verify --print-certs`로 같은지 확인한다)
- 웹 앱 빌드: `cmd /c "<작업 폴더>\Planly\build-windows.cmd"` (전체 경로로 부른다)
- 배포: 저장소 루트에서 `npx --yes wrangler@latest pages deploy dist --project-name=todoplanner --branch=main --commit-dirty=true`

## 3. 끝난 단계

- **0단계**: JDK, Android SDK, Gradle 설치 (위 도구 폴더).
- **1단계** (커밋 `78f3794`, 폰 확인됨): WebView 앱. 이름 "to do planner", 골드 로고 아이콘, 주소창 없는 전체 화면, 로그인·데이터 유지, 오프라인,
  todoplanner.pages.dev만 앱 안에서 열고 다른 링크는 기본 브라우저, 뒤로 가기, 회전, 다크 모드, 키보드 가림 방지.
- **2단계** (커밋 `734c712`, `3249ca3`, 폰 확인됨: 로그인, 위젯 연결 "연결됨", 아이폰 위젯 정상): 앱과 위젯 연결.
  - 앱: `AppBridge`(연결 통로), `SecretStore`(AndroidKeyStore AES-GCM으로 키 암호화 저장), `WidgetRepo`(서버에서 받아 보관), `WidgetUpdater`(갱신 한 곳), `SettingsActivity`(위젯 연결 상태·지금 갱신).
  - 2단계의 APK: 1.0.6. (지금 마지막 APK: 1.0.9, 4단계 갱신 규칙까지)

## 4. 서버와 웹 앱에서 바꾼 것 (2단계, 배포됨)

- `functions/api/widget-key.js`, `server/sync-node.js`: 선택 항목 `slot` 추가 (`/^[a-z0-9]{1,24}$/`, 아니면 400 `bad_slot`).
  KV 키 `wc:<code>:<slot>`. slot이 없으면 예전과 완전히 같다. → 안드로이드 기기 전용 위젯 키가 아이폰 Scriptable·PC 위젯이 쓰는 기본 키와 따로 논다.
- `src/app.html`: 연결 통로 `window.PlannerAndroid` (앱의 WebView에서 todoplanner.pages.dev 페이지에만 있음. 일반 브라우저·아이폰에서는 아무 일도 안 함).
  웹 앱 → 앱 메시지(JSON) 종류:
  - `{type:'key', key}`: 기기 전용 읽기 키(`pwk.` + 43자)를 넘긴다. 로그인 상태로 시작할 때.
  - `{type:'changed'}`: 서버 동기화에서 실제로 주고받은 것이 있을 때.
  - `{type:'logout'}`: 로그아웃 또는 로그인 화면일 때 → 앱이 키와 위젯 내용을 지운다.
  - `{type:'settings'}`: 설정의 "안드로이드 앱" 줄을 눌렀을 때 → 앱의 설정 화면.
- `src/i18n.js`: "안드로이드 앱" 문구. `index.html` 다시 빌드.
- 위젯 내용 주소: `GET /api/widget?from&to&detail&t` + `Authorization: Bearer <키>` (읽기 전용, 서버 변경 없음). 서버가 30초까지 예전 내용을 줄 수 있어 `changed` 뒤 35초에 한 번 더 받는다.

## 5. 3단계 진행 상황 (홈 화면 위젯)

**목표 모습 (2026-12-19 사용자 지정)**: 아이폰 main glass 위젯(세로로 긴 크기)과 아이패드의 month glass · day glass 위젯 사진.
day, week, month, dday도 이 사진들의 느낌을 기준으로 삼는다. 아이패드 사진의 달력 위젯과 하루 위젯이 month와 day의 목표 모습이다.
(사진은 대화에 붙여 준 것이라 저장소에 없다. 처음 보낼 때는 사진이 도착하지 않아 글로 적어 준 치수로 맞췄다: 사진을 다시 받으면 비교해서 다듬는다.)

써 둔 파일:

- `android/draw/` 순수 Kotlin 모듈 (앱과 PC 미리 보기가 같은 코드를 쓴다)
  - `Model.kt` 데이터 모델(Task, Name, Day, Range, Dday, Data, Scene). `Scene.style`: `glass` 투명(기본) | `pearl` 진주빛, `Scene.inkDark`: 투명 모양 글자색 어둡게.
  - `Theme.kt` 진주빛 LIGHT · DARK 색 (아이폰 위젯과 같은 값), `glassTheme(inkDark)` 투명 모양(색 한 가지, 투명도로 구분)
  - `Gfx.kt` 그리기 인터페이스 (안드로이드 Canvas / PC Java2D가 구현), `textShadow`
  - `Painter.kt` 그리기. 두 모양이 같은 뼈대(글자 크기 · 줄 수 · 배치)를 쓰고 색과 카드 질감만 다르다.
    - 글자 크기 기준(폭 345dp일 때, `u = 폭 ÷ 345`로 비율 유지): 제목 15.5 굵게, 요일 9, 날짜 숫자 12, 이름 8, TASKS · TIME TABLE 제목 9 굵게(글자 간격 넓게),
      할 일 11, 시간 숫자 9 굵게, D-day 칩 10, 갱신 시각 7. 줄 굵기 0.7dp, 투명도 0.4~0.5. **예전 글자 배율 1.18과 줄 높이 배율 1.4는 이제 쓰지 않는다.**
    - TASKS 한 줄 기준 높이 27dp(세로로 긴 크기에서 8줄쯤), 빈 줄도 그려 카드를 채움, 넘치면 마지막 줄 "+N개", 시작 시각만, 끝낸 일은 흐린 ✓.
    - TIME TABLE: 격자선 없음, 매 시간 숫자, 블록은 투명도 0.30 / 0.45 / 0.60 (진주빛은 색).
    - 달력: 달 이름 · D-day 칩은 카드 위 바깥 줄, 숫자는 칸 왼쪽 위, 남은 할 일은 숫자에 붙여 "•2", 이름 한 줄씩, 오늘 칸만 옅게 채운 둥근 네모, 기간은 이름 줄 높이의 띠 + 시작 칸 · 주 첫 칸에 이름.
    - 위젯 전체를 감싸는 유리판(흰색 0.10 + 가는 테두리). 안드로이드 위젯은 배경 흐림을 쓸 수 없어 옅은 반투명 채움으로 대신한다.
    - 크기 → 배치: 높이 < 220dp → (폭 ≥ 280 ? medium : small), 폭 < 220 → small, 높이 ≥ 420 이고 > 폭×1.15 → tall(날짜 제목 줄 있음), 그 밖 → large(날짜 제목 줄 없음, 달력 이름 줄은 높이에 맞춰 줄어듦).
  - `src/test/.../Preview.kt` PC 미리 보기 (회갈색 가짜 배경화면 위에 올려 그린다)
- `android/preview.cmd`
- `settings.gradle.kts`(`:draw`), 루트 `build.gradle.kts`(kotlin.jvm), `app/build.gradle.kts`(`implementation(project(":draw"))`)

앱 쪽 (통합 위젯, APK 1.0.7에 들어 있음):

- `AndroidGfx.kt` Canvas 구현 (글자 그림자 setShadowLayer, 여러 조각을 한 도형으로 채우는 `fillUnion`)
- `WidgetData.kt` 서버 응답(JSON) → 그리기 모델 (month 범위 + near 범위를 합친다)
- `WidgetPrefs.kt` 위젯마다 고른 모양(`glass` 기본 / `pearl`)과 글자색(밝게 기본 / 어둡게), prefs `widget_prefs`
- `WidgetRender.kt` 홈 화면이 알려 준 크기(API 31+ `OPTION_APPWIDGET_SIZES`, 그 아래는 MIN/MAX)마다 비트맵을 그려 RemoteViews로 보낸다.
  비트맵 전체 크기는 화면 픽셀 × 1.5의 절반 안으로 배율을 맞춘다. 모서리 둥글기는 `system_app_widget_background_radius`(API 31+).
- `MainWidget.kt` AppWidgetProvider: onUpdate, onAppWidgetOptionsChanged(크기 바뀌면 다시 그림), `ACTION_REFRESH`(갱신 중… → 받아 옴 → 다시 그림, goAsync 9초 제한), `redrawAll`
- `WidgetConfigActivity.kt` 위젯 설정 화면 (올릴 때 뜸, `widgetFeatures="reconfigurable"`로 길게 눌러 다시 열기)
- `res/layout/widget_main.xml`(그림 + 오른쪽 아래 48dp 누름 영역), `res/xml/widget_main_info.xml`(기본 4×4칸, 최소 110dp까지 조절, updatePeriodMillis 0),
  `res/drawable-nodpi/widget_main_preview.png`(위젯 목록 미리 보기: `preview.cmd`가 만든 `picker_main.png`를 복사한 것)
- `WidgetUpdater.redraw` → `MainWidget.redrawAll` (앱에서 수정 → `changed` 신호 → 받아 온 뒤 다시 그림)
- 타임테이블 블록: 한 할 일이 여러 시간 줄에 걸쳐도 하나의 도형(`Gfx.fillUnion`). 투명 모양 블록 투명도 0.22 / 0.36 / 0.50 (어두운 글자일 때 0.14 / 0.24 / 0.34).

나머지 네 종류 (2026-12-19, APK 1.0.8, 사용자가 폰에서 다섯 종류 모두 확인함 → 3단계 끝):

- 통합 위젯은 사용자가 폰(1.0.7)에서 확인하고 확정했다. 네 종류의 PC 미리 보기도 사용자가 확인하고 확정했다.
- `Painter.kt`에 `Scene.kind`별 그리기가 있다. 내용은 아이폰 위젯(widget/planner-widget.js)의 glass 종류와 같고, 글자 크기 · 선 굵기 · 두 모양 규칙은 통합 위젯과 같다.
  - `day`(`drawDay`): 날짜 · D-day 칩 2개, 이름 한 줄(있을 때만), TASKS(58%) | TIME TABLE(42%). 중간 크기는 이름을 날짜 옆에, TASKS 최대 5줄(64%). 작은 크기는 날짜 줄 + 할 일 목록(시간순).
  - `week`(`drawWeek`): 오늘부터 8일. 중간 크기는 8칸 한 줄, 그 밖은 4칸 두 줄. 칸마다 요일 · 날짜 · 이름 · 남은 할 일(○3, 다 끝냈으면 ✓).
    **큰 크기(배치 large · tall)에서만** 이름과 개수 사이 빈 곳에 그날 할 일 제목을 작은 글씨(7 × k)로 들어가는 만큼 적는다 (사용자 추가 요구).
    안 끝난 일 먼저(시간순), 끝낸 일은 흐리게, 긴 제목은 "…"로 줄임. 작은 · 중간 크기는 그대로.
  - `month`(`drawMonthWidget`): 작은 크기는 숫자 달력(★ ! •) + D-day 칩 1개, 중간 크기는 숫자 달력 + "다가오는 날" 5줄, 그 밖은 칸마다 이름(최대 4줄) 달력 전체.
  - `dday`(`drawDday`): 가까운 순서. 가장 가까운 것은 크게(이름 · 날짜 · D-숫자), 나머지는 한 줄씩. 없으면 "표시할 D-day가 없어요".
- `preview.cmd`가 다섯 종류 × 여러 크기 × 두 모양 PNG와 위젯 목록용 `picker_<종류>.png`를 `android app\preview`에 만든다 (파일 이름: 통합 · 하루 · 주간 · 달력 · 디데이).
- 폰 연결 (1.0.8):
  - `MainWidget.kt`: `open class MainWidget`이 공통 동작이고, 같은 파일에 `DayWidget` · `WeekWidget` · `MonthWidget` · `DdayWidget`(내용 없는 자식 클래스)이 있다.
    `MainWidget.kindOf(mgr, id)`가 위젯의 provider 클래스 이름으로 종류를 알아내고 `WidgetRender`가 그 종류로 그린다.
    `redrawAll`은 다섯 종류를 모두 다시 그린다 → 앱에서 수정했을 때(`WidgetUpdater.redraw`)와 새로 고침 버튼(어느 위젯에서 눌러도 `MainWidget`이 받음)이 전부를 갱신한다.
  - manifest에 `<receiver>` 네 개, `res/xml/widget_<종류>_info.xml` 네 개(설정 화면 · 크기 조절 · reconfigurable은 통합과 같음),
    `res/drawable-nodpi/widget_<종류>_preview.png` 네 개(`picker_<종류>.png`를 복사한 것. 그림을 바꾸면 다시 복사한다), `strings.xml`에 이름과 설명.
  - 위젯 목록의 기본 크기: 하루 4×4, 주간 4×2, 달력 4×4, 디데이 3×3. 모두 110dp까지 줄일 수 있다.
  - 레이아웃(`widget_main.xml`)과 설정 화면(`WidgetConfigActivity`)은 다섯 종류가 같이 쓴다. 모양 · 글자색은 위젯마다 따로 저장된다.

## 5-2. 4단계 갱신 규칙 (2026-12-19, APK 1.0.9)

새 권한 없음(INTERNET 하나 그대로). 주기적으로 도는 작업 없음(WorkManager · 반복 알람 없음).

- `WidgetAlarm.kt`
  - `WidgetAlarm.arm`: 다음 자정 + 2초에 알람을 건다. 위젯이 하나도 없으면 걸지 않고 지운다. 위젯을 그리거나 받아 올 때마다 다시 건다(같은 알람을 바꿔 거는 것).
    안드로이드 12 이상은 정확하지 않은 알람 두 개: `setAndAllowWhileIdle`(절전 중에도 울림) + `setWindow` 10분 창(깨어 있으면 10분 안).
    안드로이드 11 이하는 권한 없이 되는 `setExactAndAllowWhileIdle`.
  - `WidgetAlarm.retryLater`: 날짜가 바뀐 뒤 받아 오기에 실패하면(오프라인) 15분 뒤 한 번 더, 하루 최대 3번. 폰을 깨우지 않는 알람(RTC).
  - `WidgetTick`(수신기, exported=false): 자정 알람 · 재시도 알람 · `MY_PACKAGE_REPLACED`(앱 업데이트 직후) · `TIME_SET` · `TIMEZONE_CHANGED` → `WidgetUpdater.tick`.
- `WidgetUpdater.tick`: 받아 둔 내용으로 바로 다시 그림(날짜가 넘어감) → 알람 다시 걸기 → 받아 둔 내용의 "오늘"(`near.today`)이 오늘이 아니면 서버에서 한 번 받고 다시 그림.
- 재부팅 뒤: 안드로이드가 위젯마다 `APPWIDGET_UPDATE`를 보내므로 `MainWidget.onReceive`에서 `tick`(알람 다시 걸기 포함)을 부른다. `RECEIVE_BOOT_COMPLETED` 권한은 쓰지 않았다.
- 앱이 화면에서 벗어날 때: `MainActivity.onStop` → `WidgetUpdater.refresh` 한 번.
- 앱 설정 화면에 "자정 갱신" 줄: 마지막으로 울린 시각과 다음 예약 시각 (확인용).

사용자에게 알려 둔 한계와 선택지 (답을 받으면 여기에 적는다):

- 정확한 알람 권한이 없어서 자정 갱신이 몇 분(깨어 있을 때 최대 10분쯤, 깊이 잠든 상태에서는 더) 늦을 수 있다.
  초 단위로 맞추려면 `USE_EXACT_ALARM`(안드로이드 13+, 묻는 창 없음) + `SCHEDULE_EXACT_ALARM`(12 · 12L) 권한을 넣고 `arm`에서 정확한 알람을 쓰면 된다: **사용자 승인 뒤에만.**
- 재부팅 뒤 다시 그리기가 폰에서 안 되면 `RECEIVE_BOOT_COMPLETED` 권한(묻는 창 없음)을 넣는 방법이 있다: **사용자 승인 뒤에만.**
- 삼성 절전 때문에 자정 갱신이 빠지면: 설정 → 배터리 → 백그라운드 사용 한도 → "절전 상태로 전환되지 않는 앱"에 to do planner 추가.
- 진주빛 모양은 폰의 다크 모드를 따르지만, 다크 모드를 바꾼 직후에는 다음 갱신 때 바뀐다.

남은 일 (순서대로, 단계마다 멈추고 확인받기):

1. 사용자가 1.0.9 설치, 위젯, "다음 예약" 표시를 확인했다. **자정 갱신이 실제로 됐는지는 사용자가 다음 날 아침에 알려 주기로 했다 (아직 답 없음).** 늦거나 빠지면 위의 선택지를 다시 묻는다.
2. 5단계(커버 화면 · 잠금 화면)는 **보류** (5-3 참고). 사용자가 나중에 이어서 하자고 할 때 시작한다.
## 5-3. 5단계 커버 화면 · 잠금 화면: **보류, 나중에 이어서** (2026-12-19 사용자 결정)

아무것도 만들지 않았다. 아래는 조사한 내용이고, 이어서 할 때 여기서 시작한다. 추천 순서: 커버 화면 위젯 먼저 → 목록에 안 뜨면 알림.

- 4단계: 사용자가 1.0.9 설치와 "다음 예약" 표시를 확인했다. 자정 갱신 결과는 다음 날 아침에 알려 주기로 했다. 정확한 알람 권한은 넣지 않고 지금 방식으로 써 보기로 했다.
- 목표: 아이폰 lock 위젯처럼 "당일 할 일만" (날짜 · 오늘의 이름 하나 · 안 끝난 할 일 두 개 · 더 있으면 +N).
- 조사한 방법 (웹 검색 기준. 폰에서 직접 확인한 것은 없다):
  1. 삼성 기본 잠금 화면 위젯(시계 아래): 삼성이 정한 앱만 올라간다. 우리 앱을 올리는 공개된 방법을 찾지 못했다. One UI 8 이상에서 풀렸다는 확인도 찾지 못했다.
  2. Good Lock의 LockStar(갤럭시 스토어, 무료): 홈 화면 위젯을 잠금 화면 · AOD에 올릴 수 있다. 권한 · 배터리 영향 없음. 위젯이 사라지는 버그 보고가 있고 One UI 버전에 따라 다르다.
     우리 쪽 작업: 없음(기존 위젯 그대로) 또는 작음(잠금 화면용 "오늘" 위젯 한 종류 추가).
  3. 지속 알림 "오늘 할 일": 알림 권한(POST_NOTIFICATIONS, 안드로이드 13+에서 묻는 창) 필요. 계속 도는 서비스 없이 위젯과 같은 시점에만 고친다 → 배터리 영향 거의 없음.
     안드로이드 14+에서는 잠금을 푼 상태에서 사용자가 밀어서 지울 수 있다(다음 갱신 때 다시 뜸). 잠금 화면에 내용이 보이려면 폰의 잠금 화면 알림 설정이 "카드/내용 표시"여야 한다.
  4. Now Bar / 라이브 알림(One UI 8, 안드로이드 16): 진행 중인 일(배달 · 타이머)용이라 맞지 않는다. 권하지 않음.
- 사용자의 One UI 버전은 아직 모른다 (설정 → 휴대전화 정보 → 소프트웨어 정보).
### 커버 화면(플렉스 윈도우) 조사 (2026-12-19)

- 사용자의 폰은 **갤럭시 Z 플립 6**. One UI · Android 버전 숫자는 아직 못 받았다(메시지에 "(숫자)"로만 왔다).
- 삼성 개발자 문서(플립 5 기준으로 쓰여 있음. 플립 6 · 7 언급 없음, 승인 절차 언급 없음)에서 확인한 것:
  - 위젯 `<receiver>`에 meta-data 두 개: `android.appwidget.provider`(보통 위젯 정보) + `com.samsung.android.appwidget.provider`(삼성용 xml).
  - 삼성용 xml: `<samsung-appwidget-provider display="sub_screen">`
  - 위젯 정보 xml: `minWidth="352dp"`, `minHeight="339dp"`, `resizeMode="horizontal|vertical"`, `widgetCategory="keyguard"`
  - 누르면 열 화면: PendingIntent에 `ActivityOptions.makeBasic().apply { launchDisplayId = 0(안쪽 화면) / 1(커버 화면) }.toBundle()`
  - 사용자가 켜는 곳: 설정 → 커버 화면 → 위젯. Good Lock 필요하다는 말은 없다.
  - 문서: developer.samsung.com/galaxy-z/flex_window.html, developer.samsung.com/codelab/galaxy-z/widget-flex-window.html
- 추측(확인 안 됨): 플립 6에서도 같은 방식으로 된다, 사설 서명 APK도 목록에 뜬다, 설정 화면(configure)은 커버 위젯에 붙이지 않는 편이 안전하다.
- 만들기로 하면: 커버 전용 provider 한 종류(`CoverWidget`, kind `cover`)를 따로 두고, 폰에서 목록에 뜨는지부터 확인한다. 할 일을 두 개만 보일지 들어가는 만큼 보일지는 사용자에게 묻는다.
## 6. 남은 요구 사항 (사용자가 적어 준 그대로)

3단계 (홈 화면 위젯)
- 통합(main) 위젯 하나를 먼저 끝까지 만들어서 APK를 주고 멈추기. 내가 폰에서 확인한 뒤 나머지 네 종류(day, week, month, dday)를 만들기.
- 그림은 아이폰 Scriptable 그림 종류(widget/planner-widget.js)와 같은 구성·색·비율. 글자 배율 1.18, TASKS 줄 높이 배율 1.4.
- 위젯 크기를 바꾸면 그 크기에 맞게 다시 그려서 항상 꽉 채우기. 구석에 새로 고침 버튼과 마지막 갱신 시각.
- PC 미리 보기 PNG는 android app\preview에 저장하고 저장소에는 올리지 않기.
- 위젯마다 모양을 두 가지 중에서 고를 수 있게 하기: "진주빛"(기본)과 "투명".
  · 진주빛: 지금 만드는 그림 그대로.
  · 투명: 아이폰의 glass 종류처럼 배경 없이 배경화면이 비쳐 보이고, 글자와 가는 테두리 선만 보이는 모양.
    카드 테두리는 흰색 반투명 선, 글자는 흰색 계열, 타임테이블 블록은 흰색 반투명으로 채우고 투명도 차이로 구분.
    배경화면이 밝을 때도 읽히도록 글자에 옅은 그림자를 넣거나, 글자색을 "밝게 / 어둡게" 고를 수 있게 하기.
  · 위젯을 홈 화면에 올릴 때 뜨는 설정 화면에서 모양을 고르고, 나중에 위젯을 길게 눌러서도 바꿀 수 있게 하기.
  · 다섯 종류 모두 두 모양을 지원. 통합 위젯을 먼저 만들 때 두 모양을 다 만들어서 미리 보기로 보여 주기.

(3단계에 대해 앞서 받은 요구도 그대로다: 다섯 종류가 위젯 목록에 따로 보이고 종류마다 미리 보기 그림, 폰이 다크 모드면 다크 테마,
 작은 크기는 적게·큰 크기는 많이 보이게 아이폰 크기 규칙대로, 위젯을 누르면 앱 열기, 새로 고침 버튼은 누르면 즉시 받아 오기,
 실패하면 마지막 내용을 유지하고 "오프라인" 표시, 삼성 One UI의 모서리 둥글기·여백 확인.)

4단계 (갱신): 주기 갱신(WorkManager 15분)은 넣지 않기. 아래 다섯 경우만.
  1. 앱에서 수정해서 서버 동기화가 끝났을 때 즉시
  2. 앱이 화면에서 벗어날 때 한 번
  3. 위젯의 새로 고침 버튼을 눌렀을 때
  4. 자정 직후 하루 한 번
  5. 폰을 재부팅한 뒤, 앱을 업데이트한 뒤

(배터리 최적화 안내는 넣지 않는다. 자정 갱신은 AlarmManager의 정확하지 않은 알람(allow-while-idle)을 매번 다시 거는 방식으로, 정확한 알람 권한은 쓰지 않는다.
 삼성 절전 때문에 자정 갱신이 빠지면 한 줄 안내: 설정 → 배터리 → 백그라운드 사용 한도 → "절전 상태로 전환되지 않는 앱"에 to do planner 추가.)

5단계 (잠금 화면): 삼성 One UI에서 잠금 화면 위젯이 가능한지 조사하고, 불가능하면 "오늘 할 일" 지속 알림으로 구현.
  내용은 아이폰 lock 위젯과 같게(날짜와 오늘의 이름 하나, 안 끝난 할 일 두 개, 더 있으면 +N). 앱 설정에서 켜고 끌 수 있게.
  (알림 권한을 물을 때 이유를 한 줄로 알려 주기. 조사 결과와 선택을 설명하고 멈추기.)

3단계 추가 요구 (2026-12-19, 목표 사진 기준. 위 3단계 내용 중 겹치는 것은 이쪽이 우선)
1. 기본 모양을 "투명"으로. "진주빛"은 설정에서 고르는 두 번째 모양. 위젯 전체를 감싸는 큰 둥근 판(흰색 아주 옅은 반투명 + 가는 흰 테두리) 안에 카드들이 가는 테두리로.
   아이폰 유리판 느낌을 안드로이드에서 낼 수 있는 만큼(배경 흐림이 안 되면 옅은 반투명 채움).
2. 글자와 선은 사진처럼 작고 가늘게. 세로로 긴 크기(약 345×555dp) 기준: 제목 굵게 15~16sp, 요일 9sp 흐리게, 날짜 숫자 12sp(일요일·공휴일 굵게, 다른 달 흐리게),
   이름 8sp, TASKS · TIME TABLE 제목 굵게 9sp 글자 간격 살짝 넓게, 할 일 11sp, 시간 숫자 굵게 9sp, D-day 칩 10sp 가는 테두리 알약, 갱신 시각 7sp 아주 흐리게.
   다른 크기는 이 비율 유지. 글자 배율 1.18은 적용하지 않기. 모든 테두리와 줄은 1dp 이하 가는 흰 선, 투명도 0.4~0.5.
3. 달력: 전체를 가는 테두리 둥근 카드로, 달 이름과 D-day 칩은 카드 위쪽 바깥 줄. 숫자는 칸 왼쪽 위, 그 아래 이름 한 줄씩(특별한 날 → 공휴일 → 마감일).
   오늘 칸은 둥근 네모로 옅게 채우고 가는 테두리, 다른 칸은 테두리 없음. 기간은 이름 줄 높이의 옅은 띠로 잇고 시작 칸과 주가 바뀌는 첫 칸에 이름.
   남은 할 일 개수는 그 칸 안에서 숫자에 붙여서.
4. TASKS: 줄을 많이 고르게(세로로 긴 크기에서 8줄 정도), 간격 넉넉하게. 왼쪽 내용, 오른쪽 끝 체크(끝낸 일은 "✓" 흐리게), 시간은 시작 시각만 작게.
   빈 줄도 그려서 카드 높이를 채우기. 넘치면 마지막 줄 "+N개".
5. TIME TABLE: 왼쪽에 매 시간 숫자(6 … 12, 1 … 11), 격자선 없거나 거의 안 보이게. 할 일이 있는 시간만 흰색 반투명 블록, 높이가 되면 이름. 투명도 0.30 / 0.45 / 0.60으로 구분.
6. 배치: 세로로 긴 크기는 위 약 45% 달력, 날짜 제목 한 줄, 아래 약 45%에 TASKS(약 58%)와 TIME TABLE(약 42%). 더 낮으면 날짜 제목 줄과 달력 이름 줄을 먼저 줄이고, 더 작으면 기존 크기별 규칙.
   오른쪽 아래 구석에 갱신 시각과 새로 고침 표시: 그림은 작게, 누르는 영역은 48dp 이상.
7. 진주빛도 같은 뼈대: 글자 크기, 줄 수, 배치는 똑같이, 색과 카드 질감만 진주빛.
8. day, week, month, dday도 이 사진들의 느낌이 기준. 두 번째 사진의 달력 위젯과 하루 위젯이 month와 day의 목표 모습.
미리 보기는 회갈색 배경화면 느낌의 그림 위에 올려서 보여 주기.

마무리: 단계마다 커밋, 전체가 끝나면 push. 웹 앱을 고쳤으면 빌드와 배포. 삼성 폰 설치·위젯 올리기·새 버전 설치 방법을 초보자용으로 안내.
  (끝에 도구 폴더의 내용과 전체 크기도 알려 주기.)
