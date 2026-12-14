import React from "react";
import { Cpu, RotateCcw, Shuffle } from "lucide-react";
import { useListState } from "../../hooks/useListState";
import "./QuantizationLab.css";

const samples = [
  [0.68, -0.46, 0.87, 0.15, -0.79, -0.1, 0.54, -0.3],
  [-0.09, 0.21, 0.12, -0.16, 0.06, -0.24, -0.13, 0.91],
  [0.93, 0.32, -0.81, -0.62, 0.5, 0.76, -0.22, 0.13],
];

const format = (value: number) => value.toFixed(3).replace("-", "−");

export default function QuantizationLab() {
  const [bits, setBits] = useListState("quant-bits", 2);
  const [sample, setSample] = useListState("quant-sample", 0);
  const [selected, setSelected] = useListState("quant-selected", 0);
  const weights = samples[sample].map(Math.fround);
  // 固定范围 [-1, 1]，含两端共 2^bits 个刻度。先编码为整数，再还原至原始尺度。
  const intervals = 2 ** bits - 1;
  const quantized = weights.map((value) => {
    const code = Math.round((value + 1) * intervals / 2);
    return code * 2 / intervals - 1;
  });
  const mae = weights.reduce((sum, value, i) => sum + Math.abs(value - quantized[i]), 0) / weights.length;
  const original = format(weights[selected]);
  const rounded = format(quantized[selected]);

  return (
    <div className="lab-bench quant-lab">
      <div className="quant-heading">
        <Cpu aria-hidden />
        <strong>压缩 8 个权重</strong>
        <button type="button" onClick={() => { setBits(2); setSample(0); setSelected(0); }}>
          <RotateCcw aria-hidden />重置
        </button>
      </div>

      <div className="quant-controls">
        <div role="group" aria-label="每个权重的量化位数">
          {[2, 4, 8].map((value) => (
            <button key={value} type="button" aria-pressed={bits === value} onClick={() => setBits(value)}>
              {value} 位
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setSample((n) => (n + 1) % samples.length)}>
          <Shuffle aria-hidden />换样本
        </button>
      </div>

      <div className="quant-legend">
        <span>原始 <b>{original}</b></span>
        <span>量化后 <b>{rounded}</b></span>
      </div>
      <div className="quant-chart">
        <div className="quant-axis" aria-hidden><span>1</span><span>0</span><span>−1</span></div>
        <div className="quant-plot">
          <svg viewBox="0 0 320 128" preserveAspectRatio="none" aria-hidden>
            <rect className="quant-focus" width="38" height="128" x="1" rx="8"
              style={{ transform: `translateX(${selected * 40}px)` }} />
            <path d="M0 4H320M0 34H320M0 94H320M0 124H320" stroke="#c7d9ce" strokeDasharray="2 4" />
            {weights.map((weight, i) => (
              <g key={i} transform={`translate(${40 * i + 20},64)`}>
                <rect width="11" height="60" rx="3" x="-12.5" fill="var(--lab-sea)"
                  style={{ transform: `scaleY(${-weight})` }} />
                <rect width="11" height="60" rx="3" x="1.5" fill="var(--lab-gold)" stroke="#be8212"
                  strokeWidth=".9" vectorEffect="non-scaling-stroke"
                  style={{ transform: `scaleY(${-quantized[i]})` }} />
              </g>
            ))}
            <path d="M0 64H320" stroke="var(--lab-ink)" strokeWidth="1.2" />
          </svg>
          <div className="quant-ticks" aria-hidden>
            {weights.map((_, i) => <span key={i} data-active={selected === i}>{i + 1}</span>)}
          </div>
          <input type="range" min={1} max={weights.length} value={selected + 1}
            aria-label="逐个查看权重" aria-valuetext={`第 ${selected + 1} 个，原始 ${original}，量化后 ${rounded}`}
            onChange={(e) => setSelected(e.target.valueAsNumber - 1)}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse" || e.buttons) return;
              const { left, width } = e.currentTarget.getBoundingClientRect();
              const index = Math.floor((e.clientX - left) * weights.length / width);
              if (index >= 0 && index < weights.length && index !== selected) setSelected(index);
            }} />
        </div>
      </div>

      <dl className="quant-stats" aria-live="polite" aria-atomic="true">
        <div>
          <dt>权重占用</dt>
          <dd><small>{weights.length * 4} →</small> {weights.length * bits / 8} <small>字节</small></dd>
        </div>
        <div>
          <dt>平均绝对误差</dt>
          <dd>{mae.toFixed(4)}</dd>
        </div>
      </dl>
      <p className="quant-note">示例在 −1 到 1 之间设 {intervals + 1} 个等距刻度，取最近值。仅与 32 位浮点权重对比，不计额外开销。</p>
    </div>
  );
}
