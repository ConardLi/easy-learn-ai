/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // 主色系：奶油黄 (品牌 hero 色) + 暖白 + 暖近黑
        butter: {
          DEFAULT: "#FFDA58", // 主奶油黄
          deep: "#E5BD3A", // 略深，用于 hover
          soft: "#FBE891", // 略浅，用于次表面
          tint: "#FEF6D3", // 极浅，几乎是 cream，用于区块过渡
        },
        cream: "#FCF6EC", // 暖奶油 surface
        ink: {
          DEFAULT: "#241C15", // 暖近黑 (永远不用纯黑)
          secondary: "#5A5147",
          tertiary: "#71675B",
        },
        // 装饰强调色 (Memphis pop palette, 极少量使用)
        coral: "#E07A5F", // 珊瑚红 — 主装饰
        teal: "#1B4B5A", // 深 teal — 偶尔对比
        pop: "#FF4D74", // 玫粉 — 警示/强调
      },
      fontFamily: {
        // 正文：西文 Plus Jakarta + 中文 Noto Sans SC
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans SC"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"PingFang SC"',
          "system-ui",
          "sans-serif",
        ],
        // Display 标题：中文优先 Easy AI Display (unicode-range 限定 CJK)，西文 Plus Jakarta
        // 浏览器会自动按字符 unicode 选字体：中文 → Easy AI Display，英文/数字 → Plus Jakarta
        display: [
          '"Easy AI Display"',
          '"Plus Jakarta Sans"',
          '"Noto Sans SC"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"PingFang SC"',
          "system-ui",
          "sans-serif",
        ],
        serif: ["Newsreader", "Georgia", '"Times New Roman"', "serif"],
        mono: [
          '"Geist Mono"',
          '"SF Mono"',
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        // 中文标题: line-height 不能太小 (中文字符可视高度近 1em)
        // letter-spacing 收紧但不夸张 (中文负 spacing 会挤字)
        "display-2xl": [
          "clamp(3.25rem, 8vw, 7.25rem)",
          {
            lineHeight: "1.02",
            letterSpacing: "-0.02em",
            fontWeight: "800",
          },
        ],
        "display-xl": [
          "clamp(2.5rem, 5.5vw, 4.5rem)",
          {
            lineHeight: "1.06",
            letterSpacing: "-0.015em",
            fontWeight: "800",
          },
        ],
        "display-lg": [
          "clamp(2rem, 3.8vw, 3rem)",
          {
            lineHeight: "1.12",
            letterSpacing: "-0.01em",
            fontWeight: "700",
          },
        ],
        eyebrow: [
          "0.75rem",
          {
            lineHeight: "1.2",
            letterSpacing: "0.18em",
            fontWeight: "600",
          },
        ],
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
        30: "7.5rem",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        // Mailchimp 签名 "stamp" 阴影 —— offset，无 blur，黑色
        stamp: "3px 3px 0 0 #241C15",
        "stamp-lg": "4px 4px 0 0 #241C15",
        "stamp-xl": "5px 5px 0 0 #241C15",
        "stamp-hover": "10px 10px 0 0 #241C15",
        // 软阴影 (悬浮态、温暖)
        soft: "0 4px 12px rgba(36, 28, 21, 0.08)",
        "soft-lg": "0 12px 32px rgba(36, 28, 21, 0.12)",
      },
      transitionTimingFunction: {
        // 弹簧曲线，hover 微弹起感
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        250: "200ms",
        400: "400ms",
        600: "600ms",
      },
      keyframes: {
        enterFade: { from: { opacity: "0" } },
        enterPop: { from: { opacity: "0", transform: "scale(.96)" } },
      },
    },
  },
  plugins: [],
};
