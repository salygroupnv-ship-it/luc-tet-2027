export const branches = ['Trường Sa', 'Trần Huy Liệu', 'Lê Quang Định'];
export const jobs = ['Pha chế', 'Phục vụ', 'Bếp', 'Khác'];
export const supports = [
  'Chỉ làm tại chi nhánh hiện tại',
  'Có thể hỗ trợ nếu được báo trước',
  'Linh hoạt theo điều phối'
];
export const plans = [
  'Làm việc bình thường',
  'Quay lại muộn hơn',
  'Chưa chốt',
  'Muốn trao đổi riêng với quản lý'
];
export const days = [
  '27 tháng Chạp', '28 tháng Chạp', '29 tháng Chạp',
  'Mùng 1', 'Mùng 2', 'Mùng 3', 'Mùng 4', 'Mùng 5', 'Mùng 6'
].map((lunar, i) => ({
  lunar,
  short: lunar.replace(' tháng ', ' '),
  day: String(i + 3).padStart(2, '0') + '/02',
  dow: ['T4', 'T5', 'T6', 'T7', 'CN', 'T2', 'T3', 'T4', 'T5'][i]
}));

// Sáng, chiều, tối tương ứng với ba bit 1, 2, 4. Nghỉ và chưa chốt là hai lựa chọn độc lập.
export const labels = [
  'Chưa chọn', 'Sáng', 'Chiều', 'Sáng hoặc chiều', 'Tối', 'Sáng hoặc tối',
  'Chiều hoặc tối', 'Sáng, chiều hoặc tối', 'Nghỉ', 'Chưa chốt'
];
export const modes = [1, 2, 4, 8, 9];
export const isOn = (value: number, mode: number) =>
  mode < 8 ? value > 0 && value < 8 && !!(value & mode) : value === mode;
export const toggle = (value: number, mode: number) =>
  mode >= 8 || value >= 8 ? (value === mode ? 0 : mode) : value ^ mode;
export const preferences = (schedule: number[]) =>
  modes.slice(0, 3).filter(m => schedule.some(n => isOn(n, m))).map(m => labels[m]);
export const countDays = (schedule: number[]) => [
  schedule.filter(n => n > 0 && n < 8).length,
  schedule.filter(n => n === 8).length,
  schedule.filter(n => n === 9).length
];
export const vnDate = (date: string) => date.split('-').reverse().join('/');
export const dateLabel = (plan: string) =>
  plan === plans[1] ? 'Ngày có thể đi làm lại' : plan === plans[2] ? 'Ngày dự kiến báo lại' : '';
export const fresh = () => ({
  name: '', branch: '', job: '', schedule: days.map(() => 0),
  preference: '', support: '', plan: '', date: '', note: ''
});
export type Registration = ReturnType<typeof fresh>;
export type Change = (fields: Partial<Registration>) => void;

export function getError(f: Registration, step: number) {
  if (step === 0) {
    if (!f.name.trim() || f.name.trim().length > 90) return 'Vui lòng nhập họ và tên, tối đa 90 ký tự.';
    if (!branches.includes(f.branch)) return 'Bạn đang làm ở chi nhánh nào?';
    if (!f.job.trim() || f.job.trim() === jobs[3] || f.job.trim().length > 60) {
      return 'Hãy chọn hoặc ghi rõ vị trí làm việc.';
    }
  }
  if (step === 1) {
    const i = f.schedule.findIndex(n => !Number.isInteger(n) || n < 1 || n > 9);
    if (i !== -1 || f.schedule.length !== days.length) {
      return 'Vui lòng chọn ca, nghỉ hoặc chưa chốt cho ngày ' + (days[i]?.day || 'còn thiếu') + '.';
    }
    if (f.preference && !preferences(f.schedule).includes(f.preference)) {
      return 'Ca ưu tiên phải nằm trong các ca bạn có thể làm.';
    }
  }
  if (step === 2) {
    if (!supports.includes(f.support)) return 'Hãy chọn khả năng hỗ trợ chi nhánh khác.';
    if (!plans.includes(f.plan)) return 'Hãy chọn kế hoạch sau Tết.';
    if (dateLabel(f.plan)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date) || !Number.isFinite(Date.parse(f.date)) ||
          new Date(f.date).toISOString().slice(0, 10) !== f.date) {
        return 'Vui lòng nhập ngày hợp lệ ở mục ' + dateLabel(f.plan).toLowerCase() + '.';
      }
      if (f.plan === plans[1] && f.date <= '2027-02-12') {
        return 'Vui lòng chọn ngày từ 13/02/2027 hoặc chọn “Làm việc bình thường”.';
      }
    } else if (f.date) return 'Vui lòng kiểm tra ngày đã chọn.';
    if (f.note.length > 600) return 'Ghi chú tối đa 600 ký tự.';
  }
  return '';
}
