import React from "react";

// 地图上的航线共用岛屿标签的百分比坐标。宽屏及竖屏各有一套航道。
export function OceanArt() {
  return (
    <div className="ocean-art" aria-hidden>
      <svg className="sea-shelf" viewBox="0 0 1440 720" preserveAspectRatio="none">
        <path fill="#50bdb9" opacity=".13" d="M-40 720V540C166 584 213 654 362 570S403 493 562 467 617 431 755 381 1043 444 1152 333 1316 164 1470 130V740Z"/>
        <path fill="#288994" opacity=".07" d="M0 713Q46 658 233 678C490 699 399 587 708 564S847 454 1075 466 1226 360 1440 313V730H0Z"/>
        <path fill="#fffaca" opacity=".19" d="M0 0H940C980 51 811 26 728 70S730 118 542 153 449 333 224 314 30 468 0 422Z"/>
        <g fill="none" stroke="#fffdeb" strokeWidth="1.5" opacity=".38">
          <path d="M0 555C166 600 215 665 363 581S403 504 562 478 617 442 755 392 1043 455 1152 344 1316 175 1470 141" />
          <path d="M-10 440C30 476 30 321 236 337S364 215 542 173 646 125 728 85 946 60 952-12" />
        </g>
      </svg>
      <div className="sea-texture" />
      <svg className="water-route sea-shelf" preserveAspectRatio="none" viewBox="0 0 1000 500" fill="none">
        <path className="wide-course" d="M151 343C313 362 227 224 345 193S414 90 566 156C646 198 543 250 483 278S387 389 489 365 611 304 646 344 816 392 817 298 904 297 864 209" />
        <path className="narrow-course" d="M246 113C409 77 499 197 740 144S577 241 360 222 46 295 262 272 580 254 740 309 588 407 338 392 157 462 260 430 517 463 739 458" />
      </svg>
      <svg className="sea-compass" viewBox="0 0 150 150" stroke="currentColor" fill="none" strokeWidth="1.2">
        <circle cx="75" cy="75" r="48"/><circle cx="75" cy="75" r="43" strokeDasharray="1 5"/>
        <circle cx="75" cy="75" r="37" />
        {[0,90,180,270].map(a => <g key={a} transform={`rotate(${a} 75 75)`}>
          <path d="M75 75L68 68 75 15 82 68Z" fill="#e5f9db"/><path d="M75 75L68 68 75 15Z" fill="currentColor"/>
          <path d="M75 75L89 69 107 43 81 61Z" fill="#e5f9db" /><path d="M75 75L89 69 107 43Z" fill="currentColor"/>
        </g>)}
        <circle cx="75" cy="75" r="7" fill="#ffcc49"/><path d="M71 11V2L79 11V2" strokeWidth="2"/>
      </svg>
      <svg className="sea-gulls" viewBox="0 0 105 70" fill="none" stroke="#20645c" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 20q12 -2 17 6q2 -11 13 -15M60 28q10 -4 17 5q3 -13 19 -15M39 54q8 -1 12 5q2 -8 10 -10"/>
      </svg>
      <svg className="sea-whale" viewBox="0 0 160 108" fill="none" stroke="#245152" strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.6">
        <path d="M7 76q18 7 48 0t71 -2q34 4 12 11t-70 3q-47 1 -61 -12" fill="#faffeb" stroke="none"/>
        <path d="M125 74c-17-7-21-26-46-27S28 54 27 74q26 9 76 3l30-1Z" fill="#579cae"/>
        <path d="M98 75q29-1 26-24-13-6-15-20 15-1 22 11 1-11 17-13-1 16-15 22 5 21-12 26" fill="#579cae"/>
        <path d="M38 66q4 5 9 0m24 4q6 13 16 9l-6-10m-21-26-4-14m9 11q1-13 13-12M54 40q-5-10-13-6M59 19l-1-6M75 20l3-4" />
        <path d="M14 80l19 0m24 3h40m27-5h22m-89 15h24" stroke="white" strokeWidth="4"/>
      </svg>
      <svg className="sea-boat" viewBox="0 0 110 100" stroke="#183f39" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M7 88q34-10 84-7M27 96l44-6" fill="none" stroke="#fffadd" strokeWidth="4"/>
        <g className="boat-hull">
          <path d="M51 75V6l21 6-21 5" fill="#ed5340"/>
          <path d="M51 21Q31 50 16 62L51 57Z" fill="#ffcf46"/>
          <path d="M56 17Q78 32 89 61L56 59Z" fill="#fffbe7"/>
          <path d="M56 35Q67 37 78 41L83 50 56 46Z" fill="#f8623f" stroke="none"/>
          <path d="M16 72l78-10-13 17-48 5Z" fill="#ae613e"/><path d="M16 72l78-10-4 6-68 9Z" fill="#fffbe7"/>
        </g>
      </svg>
    </div>
  );
}
