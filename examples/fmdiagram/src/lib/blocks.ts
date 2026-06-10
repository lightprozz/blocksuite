import type { BlockType, DocumentBlock } from '@/types';
import { generateId } from './id';

const BLOCK_PLACEHOLDERS: Record<BlockType, string> = {
  heading1: 'Tiêu đề lớn',
  heading2: 'Tiêu đề phụ',
  bullet: 'Ý điểm dòng mới',
  todo: 'Nhiệm vụ cần hoàn thành',
  callout: '💡 Chú ý hoặc lưu ý đặc biệt',
  quote: 'Trích dẫn chỉ thị/mục tiêu',
  text: 'Nhập nội dung văn bản...',
};

export function createBlock(type: BlockType): DocumentBlock {
  return {
    id: generateId('blk'),
    type,
    content: BLOCK_PLACEHOLDERS[type],
    checked: type === 'todo' ? false : undefined,
  };
}

export function moveBlockUp(blocks: DocumentBlock[], index: number): DocumentBlock[] {
  if (index <= 0) return blocks;
  const result = [...blocks];
  [result[index - 1], result[index]] = [result[index], result[index - 1]];
  return result;
}

export function moveBlockDown(blocks: DocumentBlock[], index: number): DocumentBlock[] {
  if (index >= blocks.length - 1) return blocks;
  const result = [...blocks];
  [result[index], result[index + 1]] = [result[index + 1], result[index]];
  return result;
}
