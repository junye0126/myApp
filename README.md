# 칵테일 도감

TheCocktailDB API를 이용한 칵테일 검색/즐겨찾기 웹페이지입니다.

 배포 URL : https://junye0126.github.io/myApp/
 저장소 URL : https://github.com/junye0126/myApp

 주요 기능
 - 칵테일 이름 검색
 - 칵테일 카드 클릭 시 재료와 만드는 법(영어) 상세 보기 팝업 창 띄우기
 - 즐쳐찾기 추가/빼기/보기 (새로고침해도 유지)
 - 첫 화면에 대표적인 칵테일 10개 표시
 - 상태 안내 (입력 오류, 로딩 중, 결과 없음, 요청 실패)

 사용 기술
 - HTML, JavaScript, CSS
 - jQuery(이벤트 처리, DOM 조작, fadeIn, fadeOut)
 - fetch + async/await (TheCocktailDB API 연동)
 - Git, GitHub Pages

버전
 - v1.0 : 이름 검색, 상태 안내 (기본적인 기능만 구현함)
 - v1.1 : 상세 보기 팝업 창 추가
 - v1.2 : 즐겨찾기 추가
 - v1.3 : 처음 화면에 대표적인 칵테일 10개 추가 (처음 화면이 너무 심심해 보여서)