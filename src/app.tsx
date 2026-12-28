import {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CalendarDays, Check, Info, LoaderCircle} from 'lucide-react';
import {branches, dateLabel, fresh, getError, jobs, plans, supports, type Change} from './data';
import {Choice, Schedule, steps, Summary} from './fields';
import {createSender, site} from './send';
import './style.css';

function Form() {
  const [step, setStep] = useState(0);
  const [f, setForm] = useState(fresh);
  const [custom, setCustom] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [networkError, setNetworkError] = useState(false);
  const [sending, setSending] = useState(false);
  const sender = useRef(createSender());
  const locked = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  function go(n: number) {
    setError('');
    setNetworkError(false);
    setStep(n);
    requestAnimationFrame(() => {
      top.current?.focus({preventScroll: true});
      top.current?.scrollIntoView({block: 'start'});
    });
  }

  const change: Change = fields => {
    setForm(old => ({...old, ...fields}));
    setAgreed(false);
    setError('');
    setNetworkError(false);
  };

  function closeForm() {
    sender.current = createSender();
    locked.current = false;
    setForm(fresh());
    setCustom(false);
    setAgreed(false);
    go(0);
  }

  async function advance() {
    if (locked.current || step === 4) return;
    const problem = getError(f, step);
    if (problem) { setError(problem); return; }
    if (step < 3) {
      if (step === 0) setForm(old => ({...old, name: old.name.trim(), job: old.job.trim()}));
      go(step + 1);
      return;
    }
    for (const i of [0, 1, 2]) {
      const message = getError(f, i);
      if (message) { go(i); setError(message); return; }
    }
    if (!agreed) { setError('Hãy xác nhận thông tin trước khi gửi đăng ký.'); return; }

    locked.current = true;
    setSending(true);
    setError('');
    setNetworkError(false);
    const message = await sender.current(f);
    setSending(false);
    if (message) {
      locked.current = false;
      setError(message);
      setNetworkError(true);
      return;
    }
    go(4);
  }

  return <>
    <header><div className="wrap nav">
      <div className="brand">
        <img src="./luc-coffee-tea.png" width="1000" height="1000" alt=""/>
        Lục Coffee &amp; Tea
      </div>
      <span className="internal">Dành cho nhân viên</span>
    </div></header>
    <main className="wrap">
      <section className="hero">
        <img className="art" src="./quan-luc.svg" alt="Mặt tiền LỤC Café với lồng đèn đỏ và hoa mai"/>
        <div className="headline">
          <div className="kicker"><span className="flower" aria-hidden>✿</span> Tết Đinh Mùi 2027</div>
          <h1>Đăng ký ca Tết</h1>
          <div className="period">
            <CalendarDays size={18}/> <strong>03 – 11/02/2027</strong><i/><span>27 tháng Chạp – mùng 6</span>
          </div>
        </div>
      </section>
      <div className="bodyGrid" ref={top} tabIndex={-1}>
        <aside>
          <ol aria-label="Các bước đăng ký">{steps.map((s, i) =>
            <li key={s} aria-current={step === i ? 'step' : undefined}
              className={i < step ? 'complete' : i === step ? 'current' : ''}>
              <button disabled={i >= step || step === 4 || sending} onClick={() => go(i)}>
                <b>{i < step ? <Check size={17}/> : i + 1}</b><span>{s}</span>
              </button>
            </li>
          )}</ol>
          <p className="asideText"><Info size={17}/>Quản lý sẽ cân đối nhân sự tại 3 chi nhánh và thông báo lịch chính thức.</p>
        </aside>
        <section className="card">
          {step < 4 ? <form noValidate onSubmit={event => {event.preventDefault(); advance();}}>
            <div className="intro">
              <span className="eyebrow">Bước {step + 1} / 4</span>
              <h2>{step === 1 ? 'Bạn làm được ca nào?' : steps[step]}</h2>
            </div>
            {step === 0 && <>
              <p className="lead">Bạn có thể gửi phiếu ngay, không cần đăng nhập. Quản lý LỤC sẽ dùng thông tin này để xếp ca.</p>
              <label className="field">Họ và tên <em>*</em>
                <input type="text" required autoComplete="name" name="name" maxLength={90} value={f.name}
                  placeholder="Nhập đầy đủ họ và tên" onChange={e => change({name: e.target.value})}/>
              </label>
              <Choice title="Chi nhánh đang làm việc" options={branches} value={f.branch} select={s => change({branch: s})}/>
              <Choice title="Vị trí hiện tại" options={jobs} value={custom ? jobs[3] : f.job} select={s => {
                setCustom(s === jobs[3]);
                change({job: s === jobs[3] ? '' : s});
              }}/>
              {custom && <label className="field">Vị trí khác <em>*</em>
                <input required type="text" value={f.job} placeholder="Ghi rõ vị trí làm việc"
                  maxLength={60} onChange={e => change({job: e.target.value})}/>
              </label>}
            </>}
            {step === 1 && <Schedule form={f} change={change}/>}
            {step === 2 && <>
              <Choice stack title="Bạn có thể hỗ trợ chi nhánh khác không?" options={supports}
                value={f.support} select={s => change({support: s})}/>
              <Choice stack title="Từ 12/02/2027 (mùng 7), bạn dự kiến làm việc thế nào?" options={plans}
                value={f.plan} select={s => change({plan: s, date: ''})}/>
              {dateLabel(f.plan) && <label className="field">{dateLabel(f.plan)} <em>*</em>
                <input required type="date" min={f.plan === plans[1] ? '2027-02-13' : undefined}
                  value={f.date} onChange={e => change({date: e.target.value})}/>
              </label>}
              <label className="field">Ghi chú cho quản lý <small>· Tùy chọn</small>
                <textarea rows={3} maxLength={600} placeholder="Ví dụ, mùng 3 chỉ làm đến 11 giờ hoặc cần báo trước một ngày khi đổi chi nhánh."
                  value={f.note} onChange={e => change({note: e.target.value})}/>
              </label>
            </>}
            {step === 3 && <>
              <Summary f={f} edit={sending ? undefined : go}/>
              <label className="agree">
                <input required type="checkbox" disabled={sending} checked={agreed} onChange={e => {
                  setAgreed(e.target.checked);
                  if (!networkError) setError('');
                }}/>
                Tôi đã kiểm tra thông tin và sẽ báo quản lý nếu có thay đổi. Tôi hiểu lịch chính thức do ban quản lý xác nhận.
              </label>
            </>}
            {error && <div role="alert" className="error">
              <p>{error}</p>
              {networkError && <a target="_blank" rel="noopener noreferrer" href={site + '/'}>Mở trang đăng ký gốc của LỤC</a>}
            </div>}
            <div className="actions">
              {step > 0
                ? <button type="button" className="back" disabled={sending} onClick={() => go(step - 1)}>Quay lại</button>
                : <small><em>*</em> Thông tin bắt buộc</small>}
              <button type="submit" className="primary" disabled={sending}>
                {sending ? <><LoaderCircle className="busy-icon" size={18}/> Đang gửi</>
                  : step < 3 ? 'Tiếp tục' : networkError ? 'Gửi lại' : 'Gửi đăng ký'}
              </button>
            </div>
          </form> : <>
            <div className="success" role="status">
              <span><Check size={26}/></span>
              <h2>Đã ghi nhận đăng ký</h2>
              <p>Cảm ơn bạn! Quản lý sẽ thông báo lịch chính thức sau khi tổng hợp. Nếu cần đổi lịch, bạn hãy báo quản lý chi nhánh thay vì gửi thêm phiếu.</p>
            </div>
            <Summary f={f}/>
            <div className="actions">
              <button type="button" className="back" onClick={() => window.print()}>In phiếu</button>
              <button type="button" className="primary" onClick={closeForm}>Đóng phiếu</button>
            </div>
          </>}
        </section>
      </div>
    </main>
    <footer className="wrap">Lục Coffee &amp; Tea <span>·</span> Tết Đinh Mùi 2027</footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<Form/>);
