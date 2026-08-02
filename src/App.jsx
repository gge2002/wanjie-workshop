import React, { useState } from "react";
import { Wand2, Copy, Check, Loader2, ScrollText, BookOpen, Users, Store } from "lucide-react";

async function callGenerate(prompt) {
  let res;
  try {
    res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
  } catch (networkErr) {
    throw new Error("網路連線失敗，請確認網路狀態後重試。");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error || `請求失敗 (狀態碼 ${res.status})`);
  }
  if (!data?.text?.trim()) {
    throw new Error("回應內容為空，可能是額度用盡或請求被拒。");
  }
  return data.text;
}

function parseJsonLoose(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("無法從回應中找到 JSON 內容，原始回應：" + text.slice(0, 200));
  }
  const candidate = text.slice(start, end + 1);
  try {
    return JSON.parse(candidate);
  } catch (e) {
    throw new Error("JSON 解析失敗：" + e.message);
  }
}

function Stamp({ show }) {
  return (
    <div
      className={`pointer-events-none absolute -right-3 -top-3 select-none transition-all duration-700 ${
        show ? "scale-100 opacity-90 rotate-[-8deg]" : "scale-0 opacity-0 rotate-12"
      }`}
    >
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] text-[11px] font-bold tracking-widest"
        style={{ borderColor: "#C9A227", color: "#C9A227", fontFamily: "'Noto Serif TC', serif" }}
      >
        已煉成
      </div>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text || "");
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors"
      style={{ borderColor: "#3A4152", color: copied ? "#4FD1C5" : "#8A93A6", fontFamily: "'Noto Sans TC', sans-serif" }}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "已複製" : "複製"}
    </button>
  );
}

function Ledger({ eyebrow, title, icon: Icon, children, loaded }) {
  return (
    <div className="relative rounded-lg border p-5 sm:p-6" style={{ background: "#1F2430", borderColor: "#2E3546" }}>
      <Stamp show={loaded} />
      <div className="mb-4 flex items-center gap-2">
        <Icon size={16} style={{ color: "#4FD1C5" }} />
        <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: "#8A93A6", fontFamily: "'Noto Sans TC', sans-serif" }}>
          {eyebrow}
        </span>
      </div>
      <h3 className="mb-4 text-lg font-bold" style={{ color: "#E8E3D3", fontFamily: "'Noto Serif TC', serif" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function DesignCard({ label, data }) {
  if (!data) return null;
  return (
    <div className="rounded-md border p-4" style={{ borderColor: "#2E3546", background: "#171B24" }}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold" style={{ color: "#C9A227", fontFamily: "'Noto Serif TC', serif" }}>
          {label}・{data.name}
        </span>
      </div>
      <p className="mb-3 text-sm leading-relaxed" style={{ color: "#C7CBD6" }}>
        {data.description_zh}
      </p>
      <div className="rounded p-3 text-[12px] leading-relaxed" style={{ background: "#0F1218", color: "#9FE8DF", fontFamily: "'JetBrains Mono', monospace" }}>
        {data.prompt_en}
      </div>
      <div className="mt-2 flex justify-end">
        <CopyButton text={data.prompt_en} />
      </div>
    </div>
  );
}

export default function App() {
  const [premise, setPremise] = useState(
    "主角是一個修真界天賦超群的富二代，無意間獲得了一間跨界面的店面，不同界面的人可以從一些特殊的秘境或是險地進入，主角什麼都收或是可以寄賣，從這些人身上換到不少寶物，慢慢的他找到了跨界面的秘密，遊歷各個界面。"
  );
  const [episode, setEpisode] = useState("1");
  const [length, setLength] = useState("medium");
  const [loadingScript, setLoadingScript] = useState(false);
  const [loadingDesign, setLoadingDesign] = useState(false);
  const [script, setScript] = useState("");
  const [design, setDesign] = useState(null);
  const [error, setError] = useState("");

  const lengthLabel = { short: "短片(3-5分鐘)", medium: "中長片(8-10分鐘)", long: "長片(15分鐘以上)" };

  async function handleGenerate() {
    setError("");
    setScript("");
    setDesign(null);

    setLoadingScript(true);
    let scriptText = "";
    try {
      const scriptPrompt = `你是說書型YouTube頻道的腳本編劇。根據以下故事設定，寫出第${episode}集的完整腳本，長度對應「${lengthLabel[length]}」，包含：開場鉤子、正文分段（用小標題）、結尾鉤子。使用繁體中文，口語旁白風格。只輸出腳本本身，不要多餘說明。\n\n故事設定：${premise}`;
      scriptText = await callGenerate(scriptPrompt);
      setScript(scriptText);
    } catch (e) {
      setError("【腳本生成失敗】" + e.message);
      setLoadingScript(false);
      return;
    }
    setLoadingScript(false);

    setLoadingDesign(true);
    try {
      const designPrompt = `根據以下故事設定與腳本，輸出一個嚴格的JSON物件，除了JSON以外不要輸出任何文字、不要markdown code fence，格式如下：
{"character": {"name": "角色中文名", "description_zh": "80字內中文外觀設定描述", "prompt_en": "50字內英文AI繪圖提示詞"}, "scene": {"name": "場景名稱", "description_zh": "80字內中文場景描述", "prompt_en": "50字內英文AI繪圖提示詞"}, "visitor": {"name": "本集訪客名稱", "description_zh": "80字內中文外觀描述", "prompt_en": "50字內英文AI繪圖提示詞"}}

故事設定：${premise}
本集腳本：${scriptText.slice(0, 1200)}`;
      const designText = await callGenerate(designPrompt);
      setDesign(parseJsonLoose(designText));
    } catch (e) {
      setError("【設計提示詞生成失敗】" + e.message);
    } finally {
      setLoadingDesign(false);
    }
  }

  const busy = loadingScript || loadingDesign;

  return (
    <div className="min-h-screen w-full px-4 py-10 sm:px-8" style={{ background: "#14161C" }}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.25em]" style={{ color: "#4FD1C5", fontFamily: "'Noto Sans TC', sans-serif" }}>
            <Store size={14} />
            AI 內容產線 · 一條龍立契生成
          </div>
          <h1 className="text-3xl font-black sm:text-4xl" style={{ color: "#E8E3D3", fontFamily: "'Noto Serif TC', serif" }}>
            萬界寶鋪 · 創作工坊
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "#8A93A6" }}>
            立一次契、蓋一次章，換一集腳本與整套視覺設計提示詞。生成的英文提示詞可直接貼到 Leonardo.ai、MyEdit 等繪圖工具出圖。
          </p>
        </div>

        <div className="mb-6 rounded-lg border p-5 sm:p-6" style={{ background: "#1F2430", borderColor: "#2E3546" }}>
          <div className="mb-4 flex items-center gap-2">
            <ScrollText size={16} style={{ color: "#C9A227" }} />
            <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: "#8A93A6", fontFamily: "'Noto Sans TC', sans-serif" }}>
              立契 · 故事設定
            </span>
          </div>

          <label className="mb-1 block text-xs" style={{ color: "#8A93A6" }}>故事大綱</label>
          <textarea
            value={premise}
            onChange={(e) => setPremise(e.target.value)}
            rows={4}
            className="mb-4 w-full resize-none rounded-md border p-3 text-sm leading-relaxed outline-none"
            style={{ background: "#171B24", borderColor: "#2E3546", color: "#E8E3D3" }}
          />

          <div className="mb-5 grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs" style={{ color: "#8A93A6" }}>集數</label>
              <input
                value={episode}
                onChange={(e) => setEpisode(e.target.value)}
                className="w-full rounded-md border p-2 text-sm outline-none"
                style={{ background: "#171B24", borderColor: "#2E3546", color: "#E8E3D3" }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs" style={{ color: "#8A93A6" }}>影片長度</label>
              <select
                value={length}
                onChange={(e) => setLength(e.target.value)}
                className="w-full rounded-md border p-2 text-sm outline-none"
                style={{ background: "#171B24", borderColor: "#2E3546", color: "#E8E3D3" }}
              >
                <option value="short">短片(3-5分鐘)</option>
                <option value="medium">中長片(8-10分鐘)</option>
                <option value="long">長片(15分鐘以上)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={busy || !premise.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-sm font-semibold transition-opacity disabled:opacity-50"
            style={{ background: "#C9A227", color: "#14161C", fontFamily: "'Noto Serif TC', serif" }}
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
            {busy ? "煉製中…" : "開始煉製"}
          </button>

          {error && (
            <p className="mt-3 text-xs" style={{ color: "#E27D60" }}>{error}</p>
          )}
        </div>

        {(script || loadingScript) && (
          <div className="mb-6">
            <Ledger eyebrow="卷一 · 腳本" title={`第 ${episode} 集腳本`} icon={BookOpen} loaded={!!script}>
              {loadingScript && !script ? (
                <p className="text-sm" style={{ color: "#8A93A6" }}>正在撰寫腳本…</p>
              ) : (
                <>
                  <pre className="mb-3 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: "#C7CBD6", fontFamily: "'Noto Sans TC', sans-serif" }}>
                    {script}
                  </pre>
                  <div className="flex justify-end">
                    <CopyButton text={script} />
                  </div>
                </>
              )}
            </Ledger>
          </div>
        )}

        {(design || loadingDesign) && (
          <Ledger eyebrow="卷二 · 視覺設計" title="角色與場景設計提示詞" icon={Users} loaded={!!design}>
            {loadingDesign && !design ? (
              <p className="text-sm" style={{ color: "#8A93A6" }}>正在設計角色與場景…</p>
            ) : (
              <div className="space-y-4">
                <DesignCard label="主角" data={design?.character} />
                <DesignCard label="場景" data={design?.scene} />
                <DesignCard label="訪客" data={design?.visitor} />
              </div>
            )}
          </Ledger>
        )}
      </div>
    </div>
  );
}
