import React from "react";

// 一张由远山、湖岸和营地构成的小幅木刻风景。所有松树共用同一条轮廓。
export default React.memo(function KnowledgeLandscape() {
  return (
    <svg className="trail-landscape" viewBox="0 0 734 174" fill="none" aria-hidden>
      <defs>
        <path id="trail-fir" d="M0 0L-9 21l4-1-9 17 6-2-11 20 16-3v11h6V52l16 3L9 35l5 2-9-17 4 1Z" />
        <g id="trail-pair">
          <use href="#trail-fir" />
          <use href="#trail-fir" transform="translate(22 22) scale(.69)" />
        </g>
      </defs>
      <circle cx="401" cy="77" r="53" fill="#ffcd47" />
      <path d="M117 74h85c-11-13-17-9-25-9-15-19-28-16-35-1-8-5-15 3-25 10Zm323-26h69c-10-10-15-9-20-7-8-13-21-13-26-1-10-1-13 3-23 8Z" fill="#fffcf4" />
      <path d="M0 174 59 132 100 128 171 87 190 91 242 65 262 72 310 37 348 72 362 68 420 111 471 82 501 96 535 67 660 148V174Z" fill="#a1cbbb" />
      <path d="M225 114 310 37 348 72 362 68 420 111 470 83 500 100 528 87 615 155Z" fill="#79ac9c" />
      <path d="M268 73 310 37 348 72 329 62 321 66 310 55 299 68 292 64Z" fill="#fffcf4" />
      <path d="M80 172Q213 83 270 105C347 131 415 134 507 94L597 172Z" fill="#54917d" />
      <path d="M105 173Q215 116 441 127L563 174Z" fill="#c3e5d8" />
      <path d="M212 149h121m-91-8h33m27-6h76m-46 22h57" stroke="#fffcf4" strokeWidth="2" strokeLinecap="round" />
      <g fill="#397460">
        {[96, 139, 168, 192, 234, 488, 530, 579, 623].map((x,i) =>
          <use key={x} href="#trail-pair" transform={`translate(${x} ${112 - (i % 3) * 10}) scale(${.6 + (i%2) * .2})`} />)}
      </g>
      <g fill="#225844">
        <path d="M8 174q102-52 229-27l128 27ZM305 174c133-84 256-67 355-33l53 33Z" />
        <use href="#trail-pair" transform="translate(140 75) scale(1.25)"/>
        <use href="#trail-pair" transform="translate(390 72) scale(.95)"/>
        <use href="#trail-pair" transform="translate(565 28) scale(1.65)"/>
      </g>
      <path d="M277 174q76-39 148-41c71-5 125-27 216 19l19 22Z" fill="#7ca967" />
      <path d="M356 174q1-20 80-20t35-18q61 12-14 24t-45 14Z" fill="#ffe3a4" />
      <g stroke="#173e34" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M482 59v62" />
        <path d="M483 60q14-7 33-2l-6 8 7 5q-25-2-34 2Z" fill="#ff8450"/>
        <path d="M421 135 462 85 509 88 541 139 482 145Z" fill="#ffcd47"/>
        <path d="M421 135 462 85 482 145Z" fill="#ffec9f" />
        <path d="M438 138 460 104 467 142Z" fill="#173e34"/>
        <path d="M460 80 484 149M466 80 419 140M509 88 552 132M451 99 407 128" />
        <path d="M261 42q8-3 13 3 3-9 9-9m-52 9q6-1 9 4 1-5 7-7m236-21q8-3 13 3 4-7 10-8" />
      </g>
      <g fill="#173e34">
        <path d="M64 174q122-53 239 0Zm390 0q44-17 76-12 72-42 130-13 36 1 74 25Z" />
        <use href="#trail-pair" transform="translate(212 110) scale(.86)"/>
        <use href="#trail-pair" transform="translate(600 65) scale(1.7)"/>
        <use href="#trail-pair" transform="translate(548 105) scale(.96)"/>
      </g>
      <path d="m297 156 6-10m4 6 2-9m208 9 2-5m6 4 5-7M185 164l-2-7m6 6 4-6" stroke="#ffcd47" strokeLinecap="round" strokeWidth="3" />
    </svg>
  );
});
