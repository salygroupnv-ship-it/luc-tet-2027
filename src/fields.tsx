import {useState} from 'react';
import {Check, HelpCircle, Minus, Moon, PencilLine, RotateCcw, Sun, Sunrise} from 'lucide-react';
import {countDays, dateLabel, days, isOn, labels, modes, preferences, toggle, vnDate} from './data';
import type {Change, Registration} from './data';

export const steps = ['Thông tin nhân viên', 'Ca làm dịp Tết', 'Điều phối & sau Tết', 'Kiểm tra đăng ký'];
const icons = [Sunrise, Sun, Moon, Minus, HelpCircle];

type ChoiceProps = {
  title: string;
  value: string;
  options: string[];
  select: (option: string) => void;
  stack?: boolean;
  optional?: boolean;
};

export function Choice({title, value, options, select, stack, optional}: ChoiceProps) {
  return <fieldset>
    <legend>{title} {optional ? <small>· Tùy chọn</small> : <em>*</em>}</legend>
    <div className={'choices ' + (stack ? 'stack' : 'cols' + options.length)}>
      {options.map(s => <label key={s} className={s === value ? 'picked' : ''}>
        <input type={optional ? 'checkbox' : 'radio'} name={title} value={s} checked={s === value}
          required={!optional} onChange={() => select(s === value && optional ? '' : s)}/>
        <span className="dot"/><span>{s}</span>
      </label>)}
    </div>
  </fieldset>;
}

function Counts({schedule}: {schedule: number[]}) {
  const [open, off, wait] = countDays(schedule);
  return <div className="counts">
    <span><b>{open}</b> ngày có thể làm</span>
    <span><b>{off}</b> ngày nghỉ</span>
    <span><b>{wait}</b> chưa chốt</span>
  </div>;
}

export function Schedule({form, change}: {form: Registration; change: Change}) {
  const [bulk, setBulk] = useState(0);
  const [before, setBefore] = useState<number[] | null>(null);
  const {schedule, preference} = form;
  const prefs = preferences(schedule);
  const left = schedule.filter(n => !n).length;

  function update(next: number[]) {
    const available = preferences(next);
    change({schedule: next, preference: available.length > 1 && available.includes(preference) ? preference : ''});
  }

  return <>
    <p className="lead">Chọn tất cả ca bạn có thể làm mỗi ngày. Nếu bạn chọn nhiều ca, quản lý sẽ chọn ca phù hợp trong số đó.</p>
    <div className="quick">
      <label htmlFor="fill">Điền nhanh</label>
      <div className="selectbox">
        <select id="fill" aria-label="Điền nhanh lịch chung" value={bulk} onChange={e => setBulk(+e.target.value)}>
          <option value="0">Chọn lịch chung</option>
          {[1, 2, 4, 3, 5, 6, 7, 8, 9].map(n => <option key={n} value={n}>{labels[n]}</option>)}
        </select>
      </div>
      <button type="button" className="sub" disabled={!bulk || !left} onClick={() => {
        setBefore(schedule);
        update(schedule.map(n => n || bulk));
      }}>Điền {left} ngày trống</button>
      {before && <button type="button" className="link" onClick={() => {
        update(before);
        setBefore(null);
      }}><RotateCcw size={14}/>Hoàn tác</button>}
    </div>
    <table className="schedule">
      <thead><tr><th scope="col">Ngày</th>{modes.map((m, i) => {
        const Icon = icons[i];
        return <th scope="col" key={m}><Icon aria-hidden size={17} strokeWidth={1.8}/>{labels[m]}</th>;
      })}</tr></thead>
      <tbody>{days.map((d, i) => <tr key={d.day} className={i === 3 ? 'first' : ''}>
        <th scope="row"><strong>{d.day}</strong> <small>{d.dow}</small><span>{d.short}</span></th>
        {modes.map(m => {
          const active = isOn(schedule[i], m);
          return <td key={m}>
            <button type="button" className={'slot m' + m} aria-label={d.day + ' · ' + labels[m]}
              aria-pressed={active} onClick={() => {
                setBefore(null);
                update(schedule.map((n, k) => k === i ? toggle(n, m) : n));
              }}>
              <span>{active && <Check size={16} strokeWidth={3}/>}</span>
            </button>
          </td>;
        })}
      </tr>)}</tbody>
    </table>
    <Counts schedule={schedule}/>
    {prefs.length > 1 && <Choice optional title="Bạn ưu tiên ca nào?" value={preference}
      options={prefs} select={s => change({preference: s})}/>}
  </>;
}

export function Summary({f, edit}: {f: Registration; edit?: (step: number) => void}) {
  const editButton = (i: number) => edit && <button className="link" type="button" onClick={() => edit(i)}>
    <PencilLine size={15}/> Sửa<span className="sr"> {steps[i]}</span>
  </button>;
  return <div className="review">
    <h3>{f.name}{editButton(0)}</h3>
    <p>{f.branch} · {f.job}</p>
    <h3>Lịch từ 03 đến 11/02/2027{editButton(1)}</h3>
    <Counts schedule={f.schedule}/>
    <dl>
      {days.map((d, i) => <div key={d.day}>
        <dt>{d.day} · {d.short}</dt><dd>{labels[f.schedule[i]]}</dd>
      </div>)}
      {f.preference && <div><dt>Ca ưu tiên</dt><dd>{f.preference}</dd></div>}
    </dl>
    <h3>Điều phối & sau Tết{editButton(2)}</h3>
    <dl>
      <div><dt>Hỗ trợ chi nhánh</dt><dd>{f.support}</dd></div>
      <div><dt>Từ 12/02</dt><dd>{f.plan}</dd></div>
      {f.date && <div><dt>{dateLabel(f.plan)}</dt><dd>{vnDate(f.date)}</dd></div>}
    </dl>
    {f.note && <p className="note">{f.note}</p>}
  </div>;
}
