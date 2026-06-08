export const LESSONS = [
  {
    id: 'select-all',
    combo: 'Ctrl+A',
    title: '모두 선택',
    keyName: 'A',
    description: '문서나 입력 칸의 모든 내용을 한 번에 선택합니다.',
    example: '긴 글을 복사하거나 지우기 전에 전체를 빠르게 선택할 때 사용해요.',
    prompt: '방금 배운 모두 선택 단축키를 눌러 1단계를 통과하세요.',
    hint: 'Ctrl 키를 누른 채 A를 눌러 보세요.'
  },
  {
    id: 'copy',
    combo: 'Ctrl+C',
    title: '복사',
    keyName: 'C',
    description: '선택한 내용을 클립보드에 복사합니다.',
    example: '원본은 그대로 두고 같은 내용을 다른 곳에 붙여넣고 싶을 때 사용해요.',
    prompt: '방금 배운 복사 단축키를 눌러 다음 마일스톤으로 이동하세요.',
    hint: 'Ctrl 키를 누른 채 C를 눌러 보세요.'
  },
  {
    id: 'paste',
    combo: 'Ctrl+V',
    title: '붙여넣기',
    keyName: 'V',
    description: '클립보드에 있는 내용을 현재 위치에 넣습니다.',
    example: '복사하거나 잘라낸 내용을 문서, 메일, 검색창에 넣을 때 사용해요.',
    prompt: '방금 배운 붙여넣기 단축키를 입력하세요.',
    hint: 'Ctrl 키를 누른 채 V를 눌러 보세요.'
  },
  {
    id: 'cut',
    combo: 'Ctrl+X',
    title: '잘라내기',
    keyName: 'X',
    description: '선택한 내용을 현재 위치에서 제거하고 클립보드에 보관합니다.',
    example: '문장을 다른 위치로 옮길 때 복사보다 빠르게 사용할 수 있어요.',
    prompt: '방금 배운 잘라내기 단축키로 4단계를 통과하세요.',
    hint: 'Ctrl 키를 누른 채 X를 눌러 보세요.'
  },
  {
    id: 'undo',
    combo: 'Ctrl+Z',
    title: '실행 취소',
    keyName: 'Z',
    description: '방금 한 작업을 되돌립니다.',
    example: '실수로 삭제하거나 잘못 입력했을 때 가장 먼저 떠올릴 단축키예요.',
    prompt: '방금 배운 실행 취소 단축키를 눌러 보세요.',
    hint: 'Ctrl 키를 누른 채 Z를 눌러 보세요.'
  },
  {
    id: 'redo',
    combo: 'Ctrl+Y',
    title: '다시 실행',
    keyName: 'Y',
    description: '실행 취소한 작업을 다시 적용합니다.',
    example: 'Ctrl+Z로 되돌린 내용을 다시 살리고 싶을 때 사용해요.',
    prompt: '마지막으로 다시 실행 단축키를 눌러 워크시트를 완료하세요.',
    hint: 'Ctrl 키를 누른 채 Y를 눌러 보세요.'
  }
];

export function getLesson(index) {
  return LESSONS[index] ?? null;
}

export function isCompleteIndex(index) {
  return index >= LESSONS.length;
}
