import evidence from '../data/aiEvidence.json';

export type EvidenceRecord = (typeof evidence.records)[number];
export const aiEvidence = evidence;
// Source timestamps are the sole ordering key. Publication/build dates never sort records.
export const aiRecords = [...evidence.records].sort((a, b) => {
  if (!a.createdAt) return b.createdAt ? 1 : 0;
  if (!b.createdAt) return -1;
  return Date.parse(a.createdAt) - Date.parse(b.createdAt);
});
export const evidencePath = (suffix = '') => `${import.meta.env.BASE_URL}ai-evidence/${suffix}`;
export function vietnamTime(value: string | null): string {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Không xác định';
  const date = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric',
  }).format(new Date(value));
  const time = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit',
    fractionalSecondDigits: 3, hourCycle: 'h23',
  }).format(new Date(value));
  return `${date} · ${time} GMT+7`;
}
export const documents = [
  { name: 'PROMPT_LOG_PUBLIC.csv', title: 'Bảng prompt công khai', description: 'Nội dung đã chọn lọc, thời gian gốc, nguồn và hai loại mã băm.', kind: 'CSV' },
  { name: 'PROMPT_LOG_PUBLIC.pdf', title: 'Bản đọc và in các prompt', description: 'Prompt, trích phản hồi Codex và giới hạn xác minh.', kind: 'PDF' },
  { name: 'DEVELOPMENT_TIMELINE_PUBLIC.pdf', title: 'Tiến trình phát triển', description: 'Các mốc tìm thấy trong lịch sử và những khoảng còn thiếu.', kind: 'PDF' },
  { name: 'VERIFICATION_README.md', title: 'Hướng dẫn xác minh', description: 'Cách phân biệt thời gian, bản gốc và bản công khai.', kind: 'MD' },
  { name: 'PUBLIC_SHA256_MANIFEST.txt', title: 'Danh sách SHA-256 công khai', description: 'Kiểm tra tính toàn vẹn các tệp tải xuống và JSON từng bản ghi.', kind: 'TXT' },
  { name: 'PHU_LUC_IX_LINK_MAPPING.csv', title: 'Bảng đối chiếu Phụ lục IX', description: 'Các URL dự kiến; QR chính thức chờ xác minh sau công bố.', kind: 'CSV' },
  { name: 'EVIDENCE_INDEX_PUBLIC.json', title: 'Dữ liệu công khai có cấu trúc', description: 'Tập bản ghi dùng để hiển thị chuyên mục này.', kind: 'JSON' },
  { name: 'TIME_METADATA_BASELINE.json', title: 'Mốc metadata thời gian', description: 'Timestamp nguồn và thông tin đối chiếu để kiểm tra thay đổi.', kind: 'JSON' },
];
