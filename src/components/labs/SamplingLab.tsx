import React, { useId } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { useListState } from "../../hooks/useListState";
import "./SamplingLab.css";

const words = ["海岛", "森林", "火山", "月球"];
const logits = [2.7, 2.2, 1.7, 1.25];
const initialTemperature = 0.8;
const min = 0.2;
const max = 2;

function softmax(temperature: number) {
  const peak = Math.max(...logits);
  const weights = logits.map((score) => Math.exp((score - peak) / temperature));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((weight) => weight / sum);
}

// 按累计概率取整，确保显示值加起来正好是 100.0%。抽取使用原始概率。
function percentages(probabilities: number[]) {
  let sum = 0;
  return probabilities.map((probability) => {
    const start = Math.round(sum * 1000);
    sum += probability;
    return ((Math.round(sum * 1000) - start) / 10).toFixed(1) + "%";
  });
}

function sample(probabilities: number[]) {
  let cursor = Math.random();
  for (let index = 0; index < probabilities.length - 1; index++) {
    if (cursor < probabilities[index]) return index;
    cursor -= probabilities[index];
  }
  return probabilities.length - 1;
}

type Batch = { temperature: number; counts: number[] };

export default function SamplingLab() {
  const id = useId();
  const [temperature, setTemperature] = useListState("temperature", initialTemperature);
  const [result, setResult] = useListState("sample", { index: -1, count: 0 });
  const [batches, setBatches] = useListState<Batch[]>("batches", []);
  const probabilities = softmax(temperature);
  const labels = percentages(probabilities);

  function drawBatch() {
    const counts = words.map(() => 0);
    for (let i = 0; i < 100; i++) counts[sample(probabilities)]++;
    setBatches([{ temperature, counts }, ...batches.slice(0, 1)]);
  }

  function changeTemperature(value: number) {
    setTemperature(value);
    setResult({ index: -1, count: 0 });
  }

  return (
    <div className="lab-bench sampling-lab">
      <div className="lab-question" data-sampled={result.count > 0}>
        <img src="/imgs/guide/buddy.svg" loading="lazy" width="66" height="59" alt="" />
        <div role="status" aria-atomic="true">
          {result.count > 0 && <span className="sr-only">第 {result.count} 次抽取。</span>}
          下一站，去<em key={result.count}>{words[result.index] ?? "哪里"}</em>{result.count ? "！" : "？"}
        </div>
        <button type="button" onClick={() => setResult({ index: sample(probabilities), count: result.count + 1 })}>
          <Dices key={result.count} aria-hidden />{result.count ? "再抽一次" : "抽一次"}
        </button>
      </div>

      <ul className="lab-chances" aria-label="示例候选词和抽取概率">
        {words.map((word, index) => (
          <li key={word} data-picked={result.index === index}>
            <span>{word}</span>
            <div aria-hidden><i style={{ transform: `translateX(${(probabilities[index] - 1) * 100}%)` }} /></div>
            <span>{labels[index]}</span>
          </li>
        ))}
      </ul>

      <div className="lab-controls">
        <label htmlFor={id + "-range"}>温度 <span>Temperature</span> <b>{temperature.toFixed(1)}</b></label>
        <button type="button" onClick={() => { changeTemperature(initialTemperature); setBatches([]); }}>
          <RotateCcw aria-hidden />重置
        </button>
      </div>
      <input type="range" className="lab-range" id={id + "-range"}
        min={min} max={max} step={0.1} value={temperature}
        aria-label="温度 Temperature" aria-valuetext={temperature.toFixed(1)}
        onChange={(event) => changeTemperature(event.target.valueAsNumber)}
        style={{ "--level": `${(temperature - min) / (max - min) * 100}%` } as React.CSSProperties}
      />
      <div className="lab-caption"><span>更集中</span><span>固定示例数据</span><span>更分散</span></div>
      <div className="lab-batch">
        <div>
          <strong>对比抽样结果</strong>
          <button type="button" onClick={drawBatch}><Dices size={17} />连抽 100 次</button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {batches.length > 0 && (
            <table>
              <caption className="sr-only">最近两次抽样，每次抽取 100 个词，最新结果在前</caption>
              <thead><tr><th scope="col">温度</th>{words.map(word => <th scope="col" key={word}>{word}</th>)}</tr></thead>
              <tbody>
                {batches.map((batch, i) => (
                  <tr key={i}>
                    <th scope="row">{batch.temperature.toFixed(1)}</th>
                    {batch.counts.map((count, j) => (
                      <td key={words[j]}>{count === Math.max(...batch.counts) ? <mark>{count} 次</mark> : count + " 次"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
