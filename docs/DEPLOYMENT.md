# 자동 배포

`main`에 반영하면 `.github/workflows/pages.yml`이 자동 실행됩니다.

1. JavaScript 문법과 동기화 회귀 테스트를 검사합니다. PR에서도 같은 검사를 실행합니다.
2. 정적 파일만 패키징하고 CSS·JS·샘플 JSON에 커밋 버전을 붙여 이전 캐시와 구분합니다.
3. 검사가 통과하면 GitHub Pages에 배포합니다. 별도 빌드 도구나 Supabase 비밀 키가 필요하지 않습니다.

배포 상태는 저장소 **Actions → Validate and deploy Pages**에서 확인할 수 있습니다. Actions에서 **Run workflow**를 실행하면 main을 다시 배포할 수 있습니다. 실패한 검사는 새 배포를 막고 마지막 성공한 사이트를 유지합니다.

실제 공개된 커밋은 사이트의 `deployment.json`에서 확인할 수 있습니다. 사이트는 https://cloverfoxcat-glitch.github.io/clover-japanese/ 입니다. Supabase 접속 설정은 기기별 앱 설정에서 입력하며, 배포와 별개입니다.

이 사용자의 요청은 코드 수정부터 검증·main 반영·배포까지 완료하는 것입니다. 작업자가 PR 병합과 배포 확인도 진행하므로 사용자가 매번 Merge 버튼을 누를 필요가 없습니다.
