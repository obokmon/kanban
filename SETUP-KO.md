# 아내용 칸반 적용 안내

작성 기준: 2026-12-11. 코드 작성과 로컬 검증까지 완료한 전달용 프로젝트입니다. 새 GitHub 저장소·Vercel 프로젝트·Google Sheets 생성과 실제 배포는 아래 순서로 직접 진행하세요.

## 1. 준비할 것

- 아내가 사용할 GitHub 계정 또는 새 저장소를 만들 계정
- 해당 저장소를 연결할 Vercel 계정
- 데이터를 보관할 Google 계정
- 이 프로젝트 ZIP. 압축을 풀면 `wife-kanban` 폴더가 나옵니다.
- PC에서 미리 실행하려면 Node.js 24 LTS: https://nodejs.org/

**추천 순서: 새 시트 → Google Cloud 연결 → 새 GitHub → Vercel 환경변수 → 배포 → 카드 저장 확인.**

기존 남편용 저장소를 Fork하거나 기존 환경변수를 그대로 복사할 필요가 없습니다. 새로 비어 있는 저장소에 이 코드만 올립니다. 원래 칸반의 카드·Xmind 주소·개인 계좌·기존 Google Calendar ID·실제 비밀키는 이 패키지에 포함하지 않았습니다.

## 2. 새 Google Sheets 만들기

1. 데이터를 소유할 Google 계정으로 https://sheets.new 를 엽니다.
2. 문서 이름을 `아내 칸반 데이터` 등으로 바꿉니다.
3. 아래쪽 기본 탭 이름을 **work**로 바꿉니다. 소문자 영문이고 공백이 없어야 합니다.
4. 탭을 하나 더 만들고 **personal**로 이름을 바꿉니다.
5. 프로젝트의 `sheet-headers.tsv`를 메모장으로 열어 첫 줄을 복사합니다.
6. `work` 탭의 A1에 붙여넣고, `personal` 탭 A1에도 동일하게 붙여넣습니다. A~L 12칸으로 나뉘면 정상입니다. 한 칸으로 들어가면 Sheets의 ‘데이터 → 텍스트를 열로 분할’에서 탭 구분을 사용하세요.
7. 카드 데이터는 **2행부터 비워 둡니다**. 각 탭에 2,000행을 확보하고 최소 L열까지 있어야 합니다. 코드가 부족한 행/열 확장을 시도하지만 미리 확보하면 편합니다.
8. 주소에서 문서 ID를 복사합니다.

예시 주소:

```text
https://docs.google.com/spreadsheets/d/여기가_SHEET_ID/edit
```

`SHEET_ID`에는 `여기가_SHEET_ID` 부분만 넣습니다. `/edit`, `?gid=...`, 전체 URL은 넣지 않습니다.

저장 탭 이름 `work`/`personal`은 내부 저장용 이름입니다. 사이트의 분류는 별도 `category` 열로 구분하므로 두 ‘기타’가 섞이지 않습니다. 화면은 요청한 전체/사업/개인/오복/기타 계층으로 나타납니다.

## 3. Google Cloud 서비스 계정 만들기

이 앱의 서버가 시트를 읽고 쓰는 전용 계정입니다. 사용자가 매번 Google 로그인하는 방식은 아닙니다.

1. https://console.cloud.google.com/ 에 데이터를 관리할 Google 계정으로 로그인합니다.
2. 상단 프로젝트 선택 → **새 프로젝트** → 이름 `wife-kanban` 등으로 생성합니다.
3. 만든 프로젝트를 선택합니다.
4. **API 및 서비스 → 라이브러리**에서 `Google Sheets API`를 검색하고 **사용**을 누릅니다.
5. **IAM 및 관리자 → 서비스 계정 → 서비스 계정 만들기**로 이동합니다.
6. 서비스 계정 이름을 `wife-kanban` 등으로 입력합니다.
7. 프로젝트 관리자/소유자 역할을 추가할 필요는 없습니다. 선택 단계는 건너뛰고 생성을 마칩니다.
8. 생성한 서비스 계정을 열어 **키 → 키 추가 → 새 키 만들기 → JSON**을 선택합니다.
9. 다운로드한 JSON 파일을 메모장으로 엽니다. 이후 필요한 항목은 `client_email`과 `private_key`입니다.

JSON 키 생성이 조직 정책으로 제한되어 있으면 해당 계정의 관리자에게 확인하세요. 키를 채팅이나 GitHub 파일로 올리지 않습니다.

## 4. 새 시트를 서비스 계정에 공유하기

1. 2번에서 만든 시트로 돌아갑니다.
2. 오른쪽 위 **공유**를 누릅니다.
3. JSON 파일의 **client_email** 값을 복사해 추가합니다.
4. 권한을 **편집자**로 설정하고 공유합니다.

예: `wife-kanban@프로젝트명.iam.gserviceaccount.com`

자신의 Gmail 주소가 아니라 JSON의 서비스 계정 이메일에 공유해야 합니다. 링크가 있는 모든 사용자에게 공개할 필요는 없습니다. 외부 Google Calendar나 Drive 전체 권한은 사용하지 않으므로 해당 API들은 활성화하지 않아도 됩니다.

## 5. 새 GitHub 저장소 만들기

1. https://github.com/new 를 엽니다.
2. Repository name에 `wife-kanban` 등 원하는 이름을 입력합니다.
3. **Private**을 선택합니다.
4. Create repository를 누릅니다. README를 미리 생성해도 되지만, 이 패키지의 README와 충돌하지 않게 기본 생성 옵션은 비워 두는 것이 편합니다.
5. 빈 저장소 화면의 **uploading an existing file** 또는 **Add file → Upload files**로 이동합니다.
6. ZIP을 풀어 나온 `wife-kanban` **폴더 안의 내용**을 올립니다. `src`, `api`, `lib`, `tests` 폴더와 `package.json`, `package-lock.json`, `vite.config.ts`, `index.html`, `vercel.json`, `tsconfig...` 등을 포함합니다.
7. Commit changes를 누릅니다.

확인: 저장소 첫 화면에서 `package.json`과 `src`가 바로 보여야 합니다. `wife-kanban` 폴더만 보이면 한 단계 깊게 올라간 것입니다. 이 경우 Vercel Root Directory를 `wife-kanban`으로 지정하거나, GitHub에 폴더 안의 내용을 다시 올립니다.

**ZIP 파일 자체만 GitHub에 올리면 배포되지 않습니다.** `node_modules`, `dist`, 실제 `.env.local`, 서비스 계정 JSON 키는 올리지 않습니다. 전달 ZIP에는 이 파일들이 제외되어 있습니다.

### 폴더 업로드가 어려울 때: GitHub Desktop

1. https://desktop.github.com/ 설치 후 로그인합니다.
2. 새 저장소를 PC로 Clone합니다.
3. 압축 해제한 폴더 안의 파일들을 Clone한 저장소 폴더 안으로 복사합니다.
4. GitHub Desktop에서 Summary에 `Initial Kanban` 입력 → Commit → Push origin을 누릅니다.
5. GitHub 웹에서 파일이 올라왔는지 확인합니다.

## 6. Vercel에 새 프로젝트 연결

1. https://vercel.com/new 로 이동합니다.
2. GitHub 계정으로 연결합니다. 저장소가 보이지 않으면 Import Git Repository 근처에서 GitHub 앱 권한을 열어 **새 저장소 접근 권한**을 추가합니다.
3. `wife-kanban` 저장소의 **Import**를 누릅니다.
4. 다음 설정을 확인합니다.

| 항목 | 값 |
|---|---|
| Project Name | wife-kanban 또는 원하는 새 이름 |
| Framework Preset | Vite |
| Root Directory | 저장소에 package.json이 바로 있으면 기본값 |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm ci --include=dev (기본 자동 감지도 가능) |
| Node.js Version | 24.x |

아직 Deploy를 누르기 전 아래 환경변수를 등록하면 편합니다. 이미 눌렀어도 설정 후 다시 배포하면 됩니다.

## 7. Vercel 환경변수 5개 등록

첫 Import 화면의 Environment Variables, 또는 프로젝트의 **Settings → Environment Variables**에서 추가합니다. 운영용 **Production**에 적용하고, 미리보기까지 테스트하려면 Preview에도 같은 값을 추가합니다.

| Key | Value | 복사할 위치 |
|---|---|---|
| SHEET_ID | 새 Google Sheets 문서 ID | 2번의 주소 가운데 ID |
| GOOGLE_CLIENT_EMAIL | 서비스 계정 이메일 | JSON의 client_email |
| GOOGLE_PRIVATE_KEY | 서비스 계정 비밀키 전체 | JSON의 private_key |
| APP_PASSWORD | 아내가 사용할 긴 비밀번호 | 직접 생성, 12자 이상·20자 이상 권장 |
| SESSION_SECRET | 세션 서명용 무작위 문자열 | 별도 생성, 32자 이상 |

### GOOGLE_PRIVATE_KEY 붙여넣기

- `-----BEGIN PRIVATE KEY-----`부터 `-----END PRIVATE KEY-----`까지 모두 필요합니다.
- JSON 바깥의 따옴표나 `private_key:`라는 이름은 넣지 않습니다.
- 값에 들어 있는 `\n`은 그대로 넣어도 됩니다. 서버 코드가 실제 줄바꿈으로 변환합니다. 이미 여러 줄인 키도 처리합니다.
- 앱 비밀번호와 구글 비밀번호는 서로 다릅니다. `APP_PASSWORD`에 Google 계정 비밀번호를 넣지 마세요.
- 이 5개의 이름 앞에는 **VITE_를 붙이지 않습니다.** 서버에서만 읽는 비밀 값입니다.

### SESSION_SECRET 생성 방법

Node.js가 설치된 PC의 터미널/PowerShell에서 실행합니다.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

출력된 64자리 문자열을 복사합니다. `APP_PASSWORD`와 같은 값을 재사용하지 않습니다.

`VITE_STORAGE_MODE`는 운영 환경에 **등록하지 마세요**. `local`로 등록하면 해당 브라우저에만 저장되고 기기 사이에서 동기화되지 않습니다.

## 8. 배포하기

1. 처음 연결 중이면 **Deploy**를 누릅니다.
2. 이미 배포한 프로젝트에서 환경변수를 추가/변경했다면 **Deployments → 최근 배포의 ... → Redeploy**로 다시 배포합니다. 환경변수 변경은 기존 배포에 자동 반영되지 않습니다.
3. 완료 상태가 Ready가 되면 Visit 또는 표시된 `https://...vercel.app` 주소를 엽니다.
4. 보드 비밀번호를 입력합니다.
5. 첫 화면 오른쪽 위 동기화 상태가 정상인지 확인합니다.

앞으로 GitHub main 브랜치에 코드를 Commit/Push하면 연결된 Vercel이 새 버전을 자동 배포합니다.

## 9. 최초 확인 순서

아래 테스트 카드를 직접 만든 뒤 지워도 됩니다.

1. 유튜브를 선택해 `테스트 1208`을 빠른 입력으로 등록합니다. 12월 8일 날짜가 들어가는지 확인합니다.
2. SNS/사주에도 카드를 하나씩 추가합니다.
3. 사업을 누르면 사업 하위 4개 분류만 모여야 합니다.
4. 개인·오복·최상위 기타는 각각 자기 분류만 나와야 합니다.
5. 사업 아래 기타와 최상위 기타에 서로 다른 카드를 만들어 섞이지 않는지 확인합니다.
6. 카드 편집에서 `12/8+5`를 넣고 저장해 12월 13일인지 확인합니다.
7. 같은 칸에서 카드를 위아래로 드래그합니다.
8. 다른 칸으로 드래그하고, 키보드 Shift+→로 단계도 변경합니다.
9. Shift+H로 ON HOLD에 넣고, 다시 Shift+H로 TO-DO로 꺼냅니다.
10. 브라우저를 새로고침합니다. 카드가 유지되어야 합니다.
11. Google Sheets의 work/personal 탭에도 카드 행이 생겼는지 확인합니다.
12. 휴대폰에서 **동일한 Vercel 주소**를 열고 같은 보드 비밀번호를 입력합니다. PC에서 만든 카드가 나타나야 합니다.

PC와 휴대폰이 서로 다른 저장소/다른 배포의 주소를 열고 있지 않은지도 확인하세요.

## 10. iPhone 홈 화면에 추가

1. Safari에서 Vercel 주소를 엽니다.
2. 로그인한 뒤 공유 버튼을 누릅니다.
3. **홈 화면에 추가**를 선택합니다.
4. 이름을 ‘내 칸반’ 등으로 저장합니다.

기본 웹 바로가기입니다. 오프라인 작업을 동기화하는 별도의 네이티브 앱은 아닙니다. 이 버전은 클라우드 연결이 필요합니다.

## 11. 문제가 생겼을 때

| 증상 | 먼저 확인할 것 |
|---|---|
| 빌드에서 package.json을 못 찾음 | Root Directory와 GitHub 폴더 깊이 |
| npm ci --include=dev 실패 | package.json과 package-lock.json을 같이 업로드했는지, Node 버전 |
| 보드 비밀번호 화면에 설정 오류 | APP_PASSWORD 12자 이상, SESSION_SECRET 32자 이상인지 확인 후 Redeploy |
| 로그인은 되지만 동기화 실패 | Sheets API 활성화, SHEET_ID, 서비스 계정 편집 권한, work/personal 탭 이름 |
| 비밀키 오류/저장이 안 됨 | BEGIN/END 부분과 줄바꿈, 따옴표 포함 여부, private_key 전체를 복사했는지 |
| PC와 휴대폰 데이터가 다름 | 같은 Vercel 주소·같은 SHEET_ID인지, VITE_STORAGE_MODE=local이 들어가 있지 않은지 |
| 변경한 환경변수가 반영 안 됨 | 변경 후 Redeploy했는지 |
| 이전 코드 화면이 계속 보임 | 최신 배포가 Ready인지 확인하고 Ctrl+Shift+R 또는 Safari 새로고침 |
| 두 기기에서 같은 카드 수정이 덮어써짐 | 한 기기에서 저장을 마친 후 다른 기기에서 새로고침. 실시간 동시 편집용 구조는 아님 |

Vercel 프로젝트의 Deployments에서 Build Logs, Functions/Logs에서 서버 실행 오류를 볼 수 있습니다. 사용자 화면에는 비밀키 원문이 표시되지 않도록 오류를 일반 메시지로 처리했습니다.

## 12. 백업·비밀번호 변경·인수인계

- 카드 데이터는 새 Google Sheets에 있습니다. 정기적으로 파일 → 다운로드 → Microsoft Excel로 저장하면 work/personal 두 탭을 함께 보관할 수 있습니다.
- 복구하려면 운영을 잠시 멈추고 해당 탭의 원래 A~L 열 구조와 id를 유지한 채 복원하세요. id를 지우거나 바꾸면 기존 카드와 연결되지 않습니다.
- APP_PASSWORD를 변경하고 Redeploy하면 기존 로그인 세션은 무효가 됩니다. 아내의 기기에서 새 비밀번호로 다시 로그인하면 됩니다.
- GitHub는 코드, Vercel은 실행 서버, Google Sheets는 카드 데이터입니다. 세 곳의 계정 소유자와 복구 방법을 함께 기록해 두세요.
- 서비스 계정 JSON 키는 GitHub/화면/채팅에 올리지 않고 별도 보관합니다. 노출되었다면 Google Cloud에서 해당 키를 폐기하고 새 키로 환경변수를 교체합니다.

## 공식 참고 문서

- GitHub 파일/폴더 업로드: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- Vite on Vercel: https://vercel.com/docs/frameworks/frontend/vite
- Vercel 환경변수: https://vercel.com/docs/environment-variables
- Google Sheets API 설정: https://developers.google.com/workspace/sheets/api/quickstart/nodejs
- 서비스 계정 JSON 키 생성: https://cloud.google.com/iam/docs/keys-create-delete

Google Sheets Quickstart의 OAuth 사용자 로그인 절차 대신, 이 패키지는 위 3~4번의 서비스 계정 방식으로 연결합니다. 콘솔 메뉴 이름은 화면 언어와 서비스 업데이트에 따라 조금 달라질 수 있습니다.
