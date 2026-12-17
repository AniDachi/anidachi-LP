import { homePlatformList } from "../home-platforms";
import { ko as settings } from "../../../extension/src/i18n/ko/settings";

export const koExtensionUsingSteps = [
  { name: "캡슐 열기", text: "플레이어 오른쪽 위에 있는 캡슐을 누르면 방 메뉴가 열립니다." },
  { name: "방 만들기", text: "‘방 만들기’를 누르세요. Free 요금제에서는 방장 포함 최대 4명이 매일 30분 동안 함께 볼 수 있습니다." },
  { name: "친구 초대", text: "초록색 링크 아이콘을 눌러 6자리 코드나 링크를 공유하세요. 친구 아이콘을 누르면 친구와 그룹을 초대할 수 있습니다." },
  { name: "마이크 및 카메라 권한", text: "방장은 참여자 목록의 동그란 버튼으로 권한을 부여합니다. 흰색은 허용, 회색은 꺼짐입니다. 권한이 없어도 듣고 채팅할 수 있습니다. 카메라는 최대 4대까지 동시에 사용할 수 있습니다." },
  { name: "리액션", text: "설정 → 리액션에서 빠른 리액션을 켜세요. 1~0 숫자 키를 누르면 지정한 이모지가 전송됩니다. 이모지를 눌러 변경하세요." },
  { name: "메시지 보내기", text: "시청 중 Enter 키를 누르고 메시지를 작성한 뒤 다시 Enter 키를 눌러 보내세요." },
  { name: "화면 배치", text: "설정 → 화면 배치에서 카메라와 채팅창의 위치와 크기를 조절하고 ‘적용’을 누르세요." },
  { name: "마이크와 카메라", text: "V 키를 누른 채 말하세요. 마이크 아이콘을 누르면 계속 켜지고 다시 누르면 이전 모드로 돌아갑니다. 카메라 아이콘으로 카메라를 켜고 끕니다. 이 예시에서는 실제 기기를 사용하지 않습니다." },
  { name: "화면 설정", text: "설정 → 화면 설정에서 " + settings.autoHide + " 모드를 선택하면 포인터가 플레이어 가장자리에 다가갈 때 캡슐이 나타납니다. " + settings.smart + " 모드에서는 누군가 말하거나 포인터가 가장자리에 가까워지면 참여자가 표시됩니다." },
  { name: "방 기본 설정", text: "설정 → 방 기본 설정에서 입장 시 카메라와 마이크 상태를 정하세요. " + settings.lastUsed + " 옵션을 선택하면 직전 설정을 유지합니다." },
];
export const koExtensionInstallFaq = [
  { question: "어떤 플랫폼을 지원하나요?", answer: "AniDachi로 함께 볼 수 있는 주문형 영상 서비스는 " + homePlatformList("ko") + "입니다. Hulu는 Disney+에서 이용합니다. 각자 자신의 지역에서 같은 작품을 재생할 수 있어야 합니다." },
  { question: "확장 프로그램을 설치해야 하나요?", answer: "네. 각자 컴퓨터의 Chrome에 AniDachi를 설치하세요. 휴대전화에서는 설치 링크를 내 이메일로 보낼 수 있습니다." },
  { question: "AniDachi 아이콘은 어떻게 고정하나요?", answer: "Chrome의 확장 프로그램 메뉴에서 AniDachi 옆의 고정 아이콘을 누르세요." },
  { question: "방 코드는 어떻게 사용하나요?", answer: "확장 프로그램의 방 탭이나 AniDachi 사이트에서 숫자 6자리를 입력하세요. 방이 열려 있는 동안만 유효합니다." },
  { question: "무료로 체험할 수 있나요?", answer: "Free로 매일 30분씩 최대 4명이 함께 볼 방을 만들 수 있습니다. 다른 방에 참여하는 것은 무료입니다." },
  { question: "내 화면을 공유하나요?", answer: "아니요. 각자 본인 계정으로 영상을 재생하면 AniDachi가 재생을 동기화합니다. 마이크와 카메라는 선택 사항입니다." },
  { question: "캡슐이 보이지 않아요.", answer: "확장 프로그램이 켜져 있는지 확인하고 탭을 새로고침한 다음 지원하는 영상을 여세요. YouTube에서는 전체 시청 페이지를 여세요." },
  { question: "확장 프로그램은 어떻게 삭제하나요?", answer: "Chrome의 확장 프로그램 관리에서 AniDachi를 찾아 삭제하세요. 구독 중이라면 계정 → 구독에서 자동 갱신을 별도로 관리하세요." },
];
export const koExtensionHowToSteps = [
  { name: "확장 프로그램 추가", text: "Chrome 웹 스토어에서 ‘Chrome에 추가’를 누르고 설치를 확인하세요." },
  { name: "AniDachi 고정", text: "Chrome 확장 프로그램 메뉴에서 AniDachi 옆의 고정 아이콘을 누르세요." },
  { name: "로그인", text: "Chrome 도구 모음에서 AniDachi를 열고 로그인하세요." },
];
