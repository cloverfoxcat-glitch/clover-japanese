# 자동 배포

GitHub Pages의 **Deploy from a branch → main → / (root)** 설정을 사용합니다. main에 반영하면 GitHub의 기본 `pages build and deployment`가 사이트를 자동 배포합니다. 별도 빌드 도구나 비밀 키가 필요하지 않습니다.

`.github/workflows/pages.yml`은 PR과 main에서 JavaScript 문법, 동기화 회귀 테스트, 정적 파일 참조와 JSON을 검사합니다. main에서는 GitHub Pages 배포 기록의 커밋 SHA가 이번 커밋과 일치하고 성공했는지까지 자동 확인합니다. 검사는 GitHub 기본 배포와 별도로 실행되므로 작업자는 main 반영 전에 검사를 통과시켜야 합니다.

배포 상태는 저장소 **Actions → pages build and deployment**, 검사와 확인은 **Actions → Validate and confirm Pages**에서 볼 수 있습니다. 후자의 **Run workflow**는 현재 main이 배포되어 있는지 다시 확인합니다. 주소는 https://cloverfoxcat-glitch.github.io/clover-japanese/ 입니다.

사용자는 요청한 코드 수정부터 검증·main 반영·배포 확인까지 승인했습니다. 작업자가 PR 병합과 배포 확인도 진행하므로 사용자가 매번 Merge 버튼을 누를 필요가 없습니다. Supabase 접속 설정은 기기별 앱 설정이며 배포와 별개입니다.
