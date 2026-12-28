import type {Registration} from './data';

export const site = 'https://luc-cafe-lich-tet-dinh-mui-2027.salygroup-nv.chatgpt.site';
const endpoint = site + '/api/github-registration';
const uncertain = 'Chưa xác nhận được kết quả. Giữ trang này mở, kiểm tra kết nối và bấm gửi lại để dùng cùng mã phiếu.';

// Mỗi phiếu dùng một mã duy nhất cho cả lần gửi đầu và các lần thử lại.
export function createSender() {
  let key = '';
  let busy = false;
  return async function submit(form: Registration): Promise<string> {
    if (busy) return 'Phiếu đang được gửi.';
    busy = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    try {
      if (!globalThis.crypto?.randomUUID) return 'Vui lòng mở trang bằng trình duyệt mới có hỗ trợ HTTPS.';
      key ||= crypto.randomUUID();
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        headers: {
          'Content-Type': 'application/json',
          'x-luc': 'form',
          'x-luc-submission': key
        },
        body: JSON.stringify({...form, confirmed: true}),
        signal: controller.signal
      });
      const result = await res.json();
      if (res.ok && result?.ok === true && !result.error) return '';
      return typeof result?.error === 'string' && result.error.trim() ? result.error : uncertain;
    } catch {
      return uncertain;
    } finally {
      window.clearTimeout(timer);
      busy = false;
    }
  };
}
