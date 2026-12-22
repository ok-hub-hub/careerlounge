import { today } from "../../lib/tools/dates";

export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} がありません`);
  return el as T;
};

export const yen = (n: number): string => `${n.toLocaleString("ja-JP")}円`;

/** 全角の数字やカンマが入っても読めるようにする */
export const num = (v: string): number => {
  const s = v.normalize("NFKC").replace(/[,\s円万年日歳か月]/g, "");
  return s === "" ? NaN : Number(s);
};

export const radio = (name: string): string =>
  (document.querySelector(`input[name="${name}"]:checked`) as HTMLInputElement | null)?.value ?? "";

export interface Row {
  label: string;
  value: string;
  note?: string;
}

/** 計算結果の行を描く。値はすべて文字として入れる */
export function renderRows(dl: HTMLElement, rows: Row[]): void {
  dl.replaceChildren(
    ...rows.map(r => {
      const div = document.createElement("div");
      div.className = "tool-row";
      const dt = document.createElement("dt");
      dt.textContent = r.label;
      const dd = document.createElement("dd");
      dd.textContent = r.value;
      if (r.note) {
        const s = document.createElement("small");
        s.textContent = r.note;
        dd.append(s);
      }
      div.append(dt, dd);
      return div;
    })
  );
}

export function renderWarnings(box: HTMLElement, messages: string[]): void {
  box.replaceChildren(
    ...messages.map(m => {
      const p = document.createElement("p");
      p.className = "tool-warn";
      p.textContent = m;
      return p;
    })
  );
  box.hidden = messages.length === 0;
}

/** 入力が変わるたびに計算し直す。計算できないときは理由を出して結果を隠す */
export function mount(prefix: string, compute: () => void): void {
  const form = $<HTMLFormElement>(`${prefix}-form`);
  const run = () => {
    const error = $(`${prefix}-error`);
    const result = $(`${prefix}-result`);
    try {
      compute();
      error.hidden = true;
      result.hidden = false;
    } catch (e) {
      error.textContent = e instanceof Error ? e.message : "計算できませんでした。";
      error.hidden = false;
      result.hidden = true;
    }
  };
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("input", () => {
    $(`${prefix}-example`).hidden = true;
    run();
  });
  // 戻るボタンなどで入力が復元されたときのため
  window.addEventListener("pageshow", run);
  run();
}

export async function copyText(btn: HTMLElement, text: string): Promise<void> {
  const before = btn.dataset.label ?? btn.textContent ?? "";
  btn.dataset.label = before;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "コピーしました";
  } catch {
    btn.textContent = "コピーできませんでした";
  }
  setTimeout(() => (btn.textContent = before), 2000);
}

/** 数字の有効期限が過ぎたら、ページに注意を出す（作り直さなくても出る） */
for (const el of document.querySelectorAll<HTMLElement>("[data-valid-until]")) {
  if (today() > (el.dataset.validUntil ?? "9999")) el.hidden = false;
}
