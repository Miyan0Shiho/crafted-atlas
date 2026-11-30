export type RouteStudy = {
  id: string;
  no: string;
  chapter: string;
  chapterEn: string;
  title: string;
  en: string;
  note: string;
  instruction: string;
};

export const routeStudies: RouteStudy[] = [
  { id: 'crafted--type-variable-type--weight--paper', no: '001', chapter: '字', chapterEn: 'TYPE', title: '呼吸字重', en: 'Breathing Weight', note: '字重不是滑杆，是阅读速度。滚动时，一句话自己变重又变轻。', instruction: '滚动 / 拖动标尺' },
  { id: 'crafted--type-kinetic-text--pointer--paper', no: '002', chapter: '字', chapterEn: 'TYPE', title: '词的引力', en: 'Word Gravity', note: '让一句话对光标产生引力，松手后回到原位。', instruction: '移动指针 / 点击重置' },
  { id: 'crafted--surface-glass--lens--noir', no: '003', chapter: '质', chapterEn: 'SURFACE', title: '玻璃切片', en: 'Glass Lens', note: '拖一枚镜片越过文字，折射和放大同时发生。', instruction: '拖动镜片 / 滚轮调焦' },
  { id: 'crafted--motion-reorder-list--drag--paper', no: '004', chapter: '动', chapterEn: 'MOTION', title: '弹簧账本', en: 'Spring Ledger', note: '拖动一行，顺序在手里有重量，松手后自己落位。', instruction: '拖动行 / 方向键移动' },
  { id: 'crafted--navigation-tabs--underline--paper', no: '005', chapter: '应', chapterEn: 'RESPONSE', title: '切换的连续性', en: 'Tabs', note: '同一块内容的不同切面。切换时，阅读位置和焦点都要接住。', instruction: '点击标签 / 方向键' },
  { id: 'crafted--navigation-dock--magnification--chrome', no: '006', chapter: '应', chapterEn: 'RESPONSE', title: '靠近才放大', en: 'Dock', note: '一组入口停在屏幕边缘，指针靠近时才获得重量。', instruction: '移动指针 / 点击图标' },
  { id: 'crafted--cards-project-card--image--paper', no: '007', chapter: '构', chapterEn: 'COMPOSITION', title: '封面先说话', en: 'Project Card', note: '封面、标签、编号和下一步动作，谁先被看见。', instruction: '悬停 / 点击展开' },
  { id: 'crafted--ai-prompt-bar--plain--noir', no: '008', chapter: '应', chapterEn: 'RESPONSE', title: '一句话开始', en: 'Prompt Bar', note: '附件、上下文、长度和发送：一句话之前的全部决定。', instruction: '输入 / Enter 发送' },
  { id: 'crafted--overlays-dialog--center--noir', no: '009', chapter: '应', chapterEn: 'RESPONSE', title: '值得打断吗', en: 'Dialog', note: '打断当前任务之前，先说明为什么值得打断，以及怎么退出。', instruction: '点击 / Esc 关闭' },
  { id: 'crafted--surface-aurora--pointer--bloom', no: '010', chapter: '质', chapterEn: 'SURFACE', title: '极光', en: 'Aurora', note: '缓慢移动的光带，冷色在暗处互相让位。', instruction: '移动指针 / 定格光场' },
];
