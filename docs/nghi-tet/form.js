'use strict';

const id = name => document.getElementById(name);
const form = id('leave');
const pages = [...form.querySelectorAll('section')];
const tabs = [...document.querySelectorAll('nav button')];
const next = id('next');
const prev = id('prev');
const clean = str => str.normalize('NFC').trim().replace(/\s+/g, ' ');
const norm = str => clean(str).toLocaleLowerCase('vi');
const START = '2027-02-05', AFTER_TET = '2027-02-11';
const vn = s => s.split('-').reverse().join('/');
const day = s => Date.parse(s + 'T00:00:00Z') / 86400000;
const dateOf = n => new Date(n * 86400000).toISOString().slice(0, 10);
const range = (a,b) => vn(a) + (a === b ? '' : ' – ' + vn(b));
const validReturn = date => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  date >= AFTER_TET && Number.isFinite(day(date)) && dateOf(day(date)) === date;
let step = 0, busy = false;

function read() {
  const job = form.elements.job.value;
  const data = {
    name: clean(id('full').value), branch: form.elements.branch.value, job,
    other: job === '__other_option__' ? clean(id('other').value) : '',
    start: START, arrive: id('arrive').value,
    from: id('from').value, to: id('to').value, sign: clean(id('sign').value),
    agree: id('agree').checked
  };
  // The return date is the first workday, so leave ends the day before it.
  const after = validReturn(data.arrive) ? day(data.arrive) - day(AFTER_TET) : 0;
  data.extra = after ? 'Xin nghỉ thêm sau Tết' : 'Không xin nghỉ thêm';
  data.days = after ? range(AFTER_TET, dateOf(day(data.arrive)-1)) : '';
  data.extended = after > 2;
  data.hours = data.from + '–' + data.to;
  data.overnight = data.to && data.from && data.to < data.from;
  return data;
}

function feedback() {
  const d = read();
  const label = id('arrive').nextElementSibling;
  label.textContent = d.arrive ? vn(d.arrive) : 'Chọn ngày';
  label.classList.toggle('empty', !d.arrive);
  id('other').hidden = d.job !== '__other_option__';
  id('other').required = !id('other').hidden;
  const box = id('request');
  box.hidden = !d.days;
  box.textContent = d.days ? 'Bạn xin nghỉ thêm ' + d.days + '. Hãy báo trước ít nhất 30 ngày và chờ Ban Quản lý duyệt.' +
    (d.extended ? ' Vì thời gian nghỉ thêm vượt quá 2 ngày, bạn cần trao đổi trực tiếp với quản lý.' : '') : '';
  id('night').textContent = d.overnight ? 'Ca qua đêm, kết thúc lúc ' + d.to + ' sáng hôm sau.' : '';
}

function validate(d, page) {
  if (page === 0) {
    if (!d.name || !/\p{L}/u.test(d.name)) return ['full','Vui lòng nhập họ và tên của bạn.'];
    if (!d.branch) return ['branch','Bạn đang làm việc tại chi nhánh nào?'];
    if (!d.job) return ['job','Hãy chọn vị trí công việc hiện tại.'];
    if (d.job === '__other_option__' && !d.other) return ['other','Hãy ghi rõ vị trí công việc.'];
  } else if (page === 1) {
    if (!d.arrive) return ['arrive','Vui lòng chọn ngày bạn cam kết lên lại làm việc.'];
    if (!validReturn(d.arrive)) return ['arrive','Vui lòng chọn một ngày hợp lệ từ 11/02/2027 trở đi.'];
    if (!d.from || !d.to) return [d.from ? 'to' : 'from','Vui lòng điền cả giờ bắt đầu và kết thúc của ca đầu tiên.'];
    if (d.from === d.to) return ['to','Giờ kết thúc phải khác giờ bắt đầu.'];
  } else {
    if (norm(d.name) !== norm(d.sign)) return ['sign','Họ tên xác nhận phải trùng với họ tên ở bước đầu.'];
    if (!d.agree) return ['agree','Vui lòng đọc và đánh dấu xác nhận cam kết trước khi gửi.'];
  }
}

function summary(d, list = id('summary')) {
  list.replaceChildren();
  const rows = [
    ['Nhân viên',d.name],
    ['Chi nhánh',d.branch],
    ['Vị trí',d.other || d.job],
    ['Lịch nghỉ chung',range(d.start,dateOf(day(AFTER_TET)-1))],
    ['Nghỉ thêm',d.days ? d.days + ' · Chờ duyệt' : 'Không',d.days ? 'review' : ''],
    ['Ngày cam kết đi làm lại',vn(d.arrive),'important'],
    ['Ca đầu tiên',d.hours + (d.overnight ? ' (hôm sau)' : ''),'important']
  ];
  if (list === id('details')) rows.push(['Xác nhận',d.sign + ' · Đã cam kết']);
  for (const [k,v,css] of rows) {
    const row = document.createElement('div');
    const label = document.createElement('dt');
    const value = document.createElement('dd');
    label.textContent = k;
    value.textContent = v;
    value.className = css || '';
    row.append(label,value);
    list.append(row);
  }
}

function show(page) {
  step = page;
  id('error').hidden = true;
  pages.forEach((s,i) => { s.hidden = i !== step; });
  tabs.forEach((b,i) => {
    b.disabled = i >= step;
    b.classList.toggle('done', i < step);
    b.querySelector('b').textContent = i < step ? '✓' : String(i+1);
    if (i === step) b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  if (step === 2) summary(read());
  prev.hidden = step === 0;
  next.querySelector('span').textContent = step === 2 ? 'Gửi đăng ký' : 'Tiếp tục';
  next.disabled = false;
  pages[step].querySelector('h2').focus({preventScroll:true});
  const panel = id('panel');
  if (panel.getBoundingClientRect().top < 0 || window.matchMedia('(max-width:780px)').matches) {
    panel.scrollIntoView({block:'start'});
  }
}

function warn(field,msg) {
  const el = id(field) || form.querySelector('[name="' + field + '"]');
  id('error').textContent = msg;
  id('error').hidden = false;
  el.setAttribute('aria-invalid','true');
  el.setAttribute('aria-errormessage','error');
  el.focus();
  if (el.getBoundingClientRect().top < 20) el.scrollIntoView({block:'center'});
}

// Keep the true Google confirmation or validation error visible next to the local copy.
// A frame load alone does not prove that the response was accepted.
function fields(d) {
  const values = {
    fvv:'1', pageHistory:d.days ? '0,1,2,3' : '0,1,3',
    'entry.1646913698':d.name, 'entry.1266943042':d.branch,
    'entry.1137464481':d.job, 'entry.826503135':d.hours,
    'entry.1677320427':d.extra, 'entry.720525810':d.sign,
    'entry.440692413':id('pledge').textContent.trim()
  };
  if (d.other) values['entry.1137464481.other_option_response'] = d.other;
  if (d.days) values['entry.774422632'] = d.days;
  // Both existing Google Forms questions refer to the same personal commitment.
  // The schedule in Sheets uses the last date, not the company's reference date.
  for (const [field,date] of [[762278689,d.start],[556436574,d.arrive],[248075817,d.arrive]]) {
    const [year,month,dd] = date.split('-');
    const prefix = 'entry.' + field;
    values[prefix+'_year'] = year;
    values[prefix+'_month'] = String(Number(month));
    values[prefix+'_day'] = String(Number(dd));
  }
  return values;
}

form.addEventListener('formdata', e => {
  if (!busy) return;
  e.formData.delete('branch');
  e.formData.delete('job');
  for (const [name,value] of Object.entries(fields(read()))) e.formData.set(name,value);
});
form.addEventListener('input', e => {
  id('error').hidden = true;
  form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  if (e.target !== id('agree')) id('agree').checked = false;
  feedback();
});
form.addEventListener('change',feedback);
// Keep the browser date picker and its keyboard support. Show the chosen date in Vietnamese.
for (const input of form.querySelectorAll('input[type=date]')) {
  input.addEventListener('keydown', () => input.classList.add('keyboard'));
  input.addEventListener('blur', () => input.classList.remove('keyboard'));
  input.addEventListener('pointerdown', () => input.classList.remove('keyboard'));
  input.addEventListener('click', () => {
    if (!input.showPicker) return;
    try { input.showPicker(); } catch { /* Native control remains available. */ }
  });
}
form.addEventListener('submit', e => {
  if (busy) { e.preventDefault(); return; }
  const d = read();
  for (let i = 0; i <= step; i++) {
    const problem = validate(d,i);
    if (problem) {
      e.preventDefault();
      if (i !== step) show(i);
      warn(...problem);
      return;
    }
  }
  if (step < 2) { e.preventDefault(); show(step+1); return; }
  if (!navigator.onLine || !('FormDataEvent' in window)) {
    e.preventDefault();
    id('error').textContent = navigator.onLine ? 'Trình duyệt này chưa hỗ trợ gửi phiếu. Hãy mở lại trang bằng phiên bản mới của Chrome hoặc Safari.' : 'Bạn đang mất kết nối. Hãy kiểm tra mạng rồi gửi lại.';
    id('error').hidden = false;
    return;
  }
  busy = true;
  summary(d,id('details'));
  id('response-title').textContent = 'Đang gửi đăng ký…';
  id('retry').hidden = true;
  next.disabled = true;
  prev.disabled = true;
  next.querySelector('span').textContent = 'Đang gửi…';
  id('receipt').hidden = false;
  document.querySelector('nav').hidden = true;
  form.hidden = true;
  id('receipt-title').focus({preventScroll:true});
  id('panel').scrollIntoView({block:'start'});
  clearTimeout(receiptTimer);
  receiptTimer = setTimeout(() => {
    if (!busy) return;
    id('response-title').textContent = 'Chưa nhận được thông báo tiếp nhận';
    id('retry').hidden = false;
  }, 25000);
});
let receiptTimer;
id('answer').addEventListener('load', () => {
  if (!busy) return;
  clearTimeout(receiptTimer);
  id('response-title').textContent = 'Kết quả gửi phiếu';
  id('retry').hidden = false;
});
id('retry').onclick = () => {
  clearTimeout(receiptTimer);
  busy = false;
  id('receipt').hidden = true;
  id('answer').src = 'about:blank';
  form.hidden = false;
  document.querySelector('nav').hidden = false;
  prev.disabled = false;
  id('agree').checked = false;
  show(2);
  id('error').textContent = 'Nếu LỤC đã nhận phiếu, bạn không cần gửi lại. Hãy báo quản lý nếu cần thay đổi lịch.';
  id('error').hidden = false;
};
id('save').onclick = () => {
  const lines = Array.from(id('details').children, row => row.firstChild.textContent + ' • ' + row.lastChild.textContent);
  const content = ['LỤC COFFEE & TEA', 'Lịch đăng ký nghỉ Tết 2027', '', ...lines, '', id('pledge').textContent.trim(),
    '', 'Bản lưu thông tin đã điền. Mọi đề nghị nghỉ thêm đều cần Ban Quản lý phê duyệt.'];
  const url = URL.createObjectURL(new Blob(['\uFEFF' + content.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.download = 'LUC-lich-nghi-Tet-2027.txt';
  link.href = url;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
prev.onclick = () => { if (!busy && step > 0) show(step-1); };
tabs.forEach((tab,i) => { tab.onclick = () => { if (i < step && !busy) show(i); }; });
id('rules').onclick = () => id('policy').showModal();
id('close').onclick = id('dismiss').onclick = () => id('policy').close();
window.addEventListener('pageshow',feedback);
next.disabled = false;
feedback();
