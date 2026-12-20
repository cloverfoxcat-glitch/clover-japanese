# clover-japanese 작업 및 배포

- 이 사용자는 요청한 수정의 검증·main 반영·GitHub Pages 배포까지 승인했습니다. 검토용 PR만 남기고 사용자에게 매번 병합을 요구하지 마세요.
- 변경을 확인하고 관련 검사를 통과시킨 뒤, 이번 작업의 PR을 직접 병합하거나 main에 fast-forward로 반영하세요. 다른 사람의 무관한 PR은 자동 병합하지 마세요. 보호 규칙을 우회하거나 force push하지 마세요.
- main 반영 시 GitHub 기본 Pages가 자동 배포합니다. `.github/workflows/pages.yml`은 검사와 동일 SHA의 배포 완료 확인을 자동 수행합니다. 성공한 배포의 SHA와 작업 커밋을 확인한 뒤 완료를 알리세요. 실패하면 원인을 확인하고 가능한 범위에서 수정하세요.
- README.md와 사용자의 localStorage/동기화 데이터는 보존하세요. Supabase 비밀 키나 기기별 설정을 저장소·Pages 산출물에 넣지 마세요.
