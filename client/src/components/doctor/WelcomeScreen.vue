<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chatStore'
import DoctorAvatar from './DoctorAvatar.vue'

const router = useRouter()
const chatStore = useChatStore()

function startConsultation() {
  chatStore.resetSession()
  router.push('/chat')
}

const steps = [
  {
    num: '01',
    icon: '💬',
    title: 'AI 中医对话',
    desc: '与沈大夫倾诉你的近况与心绪，老中医温和引导，从中医视角理解你的状态',
  },
  {
    num: '02',
    icon: '🔍',
    title: '情绪辨证分析',
    desc: 'AI 基于对话分析情绪根源，给出中医证型诊断，如"肝气郁结""心脾两虚"',
  },
  {
    num: '03',
    icon: '📍',
    title: '穴位按压指导',
    desc: '推荐对应穴位，开启摄像头实时检测你的按压位置，确保准确有效',
  },
  {
    num: '04',
    icon: '📜',
    title: '个性化处方笺',
    desc: '生成中医风格处方，包含养生方案与每日练习建议，可保存下载',
  },
]

// Seven emotions with five-element mapping
const sevenEmotions = [
  { char: '喜', element: '火', pinyin: 'xǐ', meaning: 'Joy' },
  { char: '怒', element: '木', pinyin: 'nù', meaning: 'Anger' },
  { char: '忧', element: '金', pinyin: 'yōu', meaning: 'Worry' },
  { char: '思', element: '土', pinyin: 'sī', meaning: 'Pensiveness' },
  { char: '悲', element: '金', pinyin: 'bēi', meaning: 'Sorrow' },
  { char: '恐', element: '水', pinyin: 'kǒng', meaning: 'Fear' },
  { char: '惊', element: '水', pinyin: 'jīng', meaning: 'Fright' },
]

const overcomingPairs = [
  { from: '喜', fromEl: '火', to: '忧', toEl: '金', arrow: '胜' },
  { from: '忧', fromEl: '金', to: '怒', toEl: '木', arrow: '胜' },
  { from: '怒', fromEl: '木', to: '思', toEl: '土', arrow: '胜' },
  { from: '思', fromEl: '土', to: '恐', toEl: '水', arrow: '胜' },
  { from: '恐', fromEl: '水', to: '喜', toEl: '火', arrow: '胜' },
]

const externalLink = {
  title: '经络穴位查询系统',
  desc: '完整收录人体十四条经络、数百个穴位，每个穴位均可查看详细位置、功效与按摩方法，手把手教你认识全身穴位',
  url: 'https://hz.wzy.com.cn/tool/xuewei/',
}

// SVG pentagon node positions (5 nodes, radius 95, center 140,140)
// Starting from top going clockwise: 喜(火) → 忧(金) → 怒(木) → 思(土) → 恐(水)
const nodePositions = [
  { label: '喜', cx: 140, cy: 45 },
  { label: '忧', cx: 230, cy: 121 },
  { label: '怒', cx: 196, cy: 220 },
  { label: '思', cx: 84,  cy: 220 },
  { label: '恐', cx: 50,  cy: 121 },
]

function arrowLine(i: number): string {
  const from = nodePositions[i]
  const to = nodePositions[(i + 1) % 5]
  // Pull arrow endpoints back from circle edge (radius=36)
  const dx = to.cx - from.cx
  const dy = to.cy - from.cy
  const dist = Math.sqrt(dx * dx + dy * dy)
  const offset = 38
  const sx = from.cx + (dx / dist) * offset
  const sy = from.cy + (dy / dist) * offset
  const ex = to.cx - (dx / dist) * offset
  const ey = to.cy - (dy / dist) * offset
  return `M${sx},${sy} L${ex},${ey}`
}
</script>

<template>
  <div class="welcome">
    <!-- Background atmosphere -->
    <div class="bg-texture" aria-hidden="true" />
    <div class="bg-ink-wash bg-ink-1" aria-hidden="true" />
    <div class="bg-ink-wash bg-ink-2" aria-hidden="true" />

    <!-- ===== HERO ===== -->
    <section class="hero">
      <div class="hero-content">
        <div class="hero-label stagger-1">
          <span class="label-brush"></span>
          沈氏医馆
        </div>

        <h1 class="hero-headline stagger-2">
          <span class="headline-line">以古法</span>
          <span class="headline-line headline-emphasis">养心脉</span>
        </h1>

        <p class="hero-sub stagger-2">
          数字中医疗愈所 · 情志调理
        </p>

        <div class="hero-doctor stagger-3">
          <div class="hero-avatar-wrap">
            <DoctorAvatar size="large" />
          </div>
          <blockquote class="hero-quote">
            "小友，老朽行医五十余载，深信百病生于气。不妨与老朽说说你的近况，让老朽为你把把心脉。"
          </blockquote>
        </div>

        <button class="cta-btn stagger-3" @click="startConsultation">
          开始问诊
          <span class="cta-arrow">→</span>
        </button>
      </div>
    </section>

    <!-- ===== 穴位学习资源 ===== -->
    <section class="learn-banner">
      <div class="learn-header">
        <span class="learn-label">扩展学习</span>
        <h2 class="learn-heading">探索人体经络穴位</h2>
        <p class="learn-intro">想要系统深入地了解每一个穴位的位置、功效与按摩方法？我们推荐这个专业的中医穴位查询工具。</p>
      </div>
      <a :href="externalLink.url" target="_blank" rel="noopener" class="learn-link">
        <div class="learn-content">
          <div class="learn-left">
            <span class="learn-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
                <path d="M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
            </span>
            <div class="learn-text">
              <h3 class="learn-title">{{ externalLink.title }}</h3>
              <p class="learn-desc">{{ externalLink.desc }}</p>
            </div>
          </div>
          <span class="learn-arrow">进入学习 →</span>
        </div>
      </a>
    </section>

    <!-- ===== 七情致病 ===== -->
    <section class="emotions">
      <div class="emotions-header stagger-1">
        <span class="emotions-label">中医基础理论</span>
        <h2 class="emotions-title">七情致病与相胜</h2>
        <p class="emotions-subtitle">情绪本是生命的常态，过则为病。中医教你用情绪疗愈情绪。</p>
      </div>

      <!-- Seven character display -->
      <div class="chars-display stagger-2">
        <div
          v-for="(em, i) in sevenEmotions"
          :key="em.char"
          :class="['char-block', `char-${i}`]"
        >
          <span class="char-main">{{ em.char }}</span>
          <span class="char-sub">{{ em.pinyin }}</span>
        </div>
      </div>

      <!-- Two-column content -->
      <div class="emotions-body">
        <!-- LEFT: Seven emotions explanation -->
        <div class="emotions-text stagger-3">
          <h3 class="text-heading">七情致病</h3>
          <p class="text-paragraph">
            中医理论中的"七情"指的是<span class="text-em">喜、怒、忧、思、悲、恐、惊</span>七种基本情绪。正常的情绪活动是人体正常的生理和精神反应，一般不会致病。只有当情绪过度强烈或持续时间过长，超出了人体的调节能力时，才会影响脏腑功能，导致"七情致病"。
          </p>

          <div class="text-mapping">
            <div class="mapping-item">
              <span class="mapping-emotion emotion-fire">喜</span>
              <span class="mapping-arrow">→</span>
              <span class="mapping-organ">心（火）</span>
            </div>
            <div class="mapping-item">
              <span class="mapping-emotion emotion-wood">怒</span>
              <span class="mapping-arrow">→</span>
              <span class="mapping-organ">肝（木）</span>
            </div>
            <div class="mapping-item">
              <span class="mapping-emotion emotion-metal">忧·悲</span>
              <span class="mapping-arrow">→</span>
              <span class="mapping-organ">肺（金）</span>
            </div>
            <div class="mapping-item">
              <span class="mapping-emotion emotion-earth">思</span>
              <span class="mapping-arrow">→</span>
              <span class="mapping-organ">脾（土）</span>
            </div>
            <div class="mapping-item">
              <span class="mapping-emotion emotion-water">恐·惊</span>
              <span class="mapping-arrow">→</span>
              <span class="mapping-organ">肾（水）</span>
            </div>
          </div>
        </div>

        <!-- RIGHT: Overcoming cycle -->
        <div class="emotions-overcoming stagger-4">
          <h3 class="text-heading">七情相胜</h3>
          <p class="text-paragraph">
            在认识到情绪致病的同时，中医也发展出了一套<span class="text-em">"情志相胜"</span>疗法。利用五行相克的原理，通过有意识地引导一种相对立的情绪，来抑制和转化另一种不良情绪，从而达到心理平衡的目的。
          </p>

          <!-- Overcoming diagram -->
          <div class="overcoming-diagram">
            <svg viewBox="0 0 280 280" class="cycle-svg">
              <!-- Pentagon connecting lines -->
              <polygon
                :points="nodePositions.map(p => `${p.cx},${p.cy}`).join(' ')"
                fill="none"
                stroke="var(--color-rule-light)"
                stroke-width="1"
              />
              <!-- Arrows between nodes (overcoming direction) -->
              <path
                v-for="(_, i) in nodePositions"
                :key="'a' + i"
                :d="arrowLine(i)"
                fill="none"
                stroke="var(--color-cinnabar)"
                stroke-width="1.5"
                marker-end="url(#arrowhead)"
              />
              <!-- Node circles -->
              <circle
                v-for="(node, i) in nodePositions"
                :key="'c' + i"
                :cx="node.cx"
                :cy="node.cy"
                r="36"
                fill="var(--color-surface)"
                stroke="var(--color-rule)"
                stroke-width="1"
              />
              <!-- Labels -->
              <text
                v-for="(node, i) in nodePositions"
                :key="'t' + i"
                :x="node.cx"
                :y="node.cy + 6"
                text-anchor="middle"
                class="cycle-char"
              >{{ node.label }}</text>
              <defs>
                <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="var(--color-cinnabar)" />
                </marker>
              </defs>
            </svg>
            <div class="cycle-caption">
              <span>五行相克 · 以情胜情</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== HOW IT WORKS ===== -->
    <section class="how-it-works">
      <div class="hiw-header stagger-1">
        <span class="hiw-label">使用方法</span>
        <h2 class="hiw-title">四步，调理身心</h2>
      </div>

      <div class="steps-grid">
        <div
          v-for="(step, i) in steps"
          :key="step.num"
          :class="['step-card', `stagger-${i + 1}`]"
        >
          <div class="step-badge">{{ step.num }}</div>
          <div class="step-icon">{{ step.icon }}</div>
          <h3 class="step-title">{{ step.title }}</h3>
          <p class="step-desc">{{ step.desc }}</p>
        </div>
      </div>

      <!-- Arrow connectors (desktop only) -->
      <div class="step-connectors" aria-hidden="true">
        <span class="connector"></span>
        <span class="connector"></span>
        <span class="connector"></span>
      </div>
    </section>

    <!-- ===== FOOTER ===== -->
    <footer class="welcome-footer">
      <span>不留存数据</span>
      <span class="footer-dot">·</span>
      <span>每次问诊都是新开始</span>
    </footer>
  </div>
</template>

<style scoped>
/* ===== LAYOUT ===== */
.welcome {
  min-height: 100vh;
  background: var(--color-paper);
  position: relative;
  overflow-x: hidden;
  isolation: isolate;
}

/* ===== BACKGROUND ===== */
.bg-texture {
  position: fixed;
  inset: 0;
  background-image:
    radial-gradient(ellipse at 30% 30%, rgba(194, 59, 50, 0.025) 0%, transparent 60%),
    radial-gradient(ellipse at 70% 70%, rgba(92, 122, 74, 0.025) 0%, transparent 60%),
    radial-gradient(ellipse at 50% 50%, rgba(184, 151, 90, 0.03) 0%, transparent 50%);
  pointer-events: none;
}

.bg-ink-wash {
  position: fixed;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.06;
  pointer-events: none;
}

.bg-ink-1 {
  width: 700px; height: 700px;
  background: var(--color-ink);
  top: -250px; right: -200px;
}

.bg-ink-2 {
  width: 400px; height: 400px;
  background: var(--color-herb);
  bottom: -120px; left: -100px;
}

/* ===== HERO ===== */
.hero {
  padding: var(--space-4xl) var(--page-gutter) var(--space-2xl);
  text-align: center;
}

.hero-content {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hero-label {
  font-family: var(--font-display);
  font-size: var(--text-label);
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-wide);
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
}

.label-brush {
  display: block;
  width: 28px;
  height: 1.5px;
  background: var(--color-cinnabar);
}

.hero-headline {
  font-family: var(--font-display);
  line-height: 1.05;
  margin-bottom: var(--space-md);
}

.headline-line {
  display: block;
  font-size: var(--text-hero);
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: var(--text-letter-spacing-tight);
}

.headline-emphasis {
  color: var(--color-cinnabar);
}

.hero-sub {
  font-family: var(--font-display);
  font-size: var(--text-body);
  color: var(--color-ink-muted);
  letter-spacing: var(--text-letter-spacing-medium);
  margin-bottom: var(--space-2xl);
}

.hero-doctor {
  display: flex;
  align-items: center;
  gap: var(--space-xl);
  margin-bottom: var(--space-2xl);
  text-align: left;
  max-width: 560px;
}

.hero-avatar-wrap {
  flex-shrink: 0;
}

.hero-quote {
  font-family: var(--font-display);
  font-size: var(--text-body);
  color: var(--color-ink-soft);
  line-height: 2;
  padding-left: var(--space-lg);
  border-left: 2px solid var(--color-rule);
  margin: 0;
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 18px 48px;
  background: var(--color-cinnabar);
  color: white;
  font-size: var(--text-subhead);
  font-weight: 600;
  letter-spacing: var(--text-letter-spacing-medium);
  border-radius: 2px;
  transition: all var(--duration-normal) var(--ease-out-expo);
  position: relative;
}

.cta-btn::after {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 1px;
  pointer-events: none;
}

.cta-btn:hover {
  background: var(--color-cinnabar-deep);
  transform: translateY(-2px);
  box-shadow: var(--shadow-glow-cinnabar);
}

.cta-arrow {
  transition: transform var(--duration-normal) var(--ease-out-expo);
}

.cta-btn:hover .cta-arrow {
  transform: translateX(6px);
}

/* ===== 七情致病 & 相胜 ===== */
.emotions {
  padding: var(--space-3xl) var(--page-gutter);
  max-width: var(--page-max);
  margin: 0 auto;
  border-top: 1px solid var(--color-rule-light);
  border-bottom: 1px solid var(--color-rule-light);
}

.emotions-header {
  text-align: center;
  margin-bottom: var(--space-2xl);
}

.emotions-label {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-label);
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-wide);
  margin-bottom: var(--space-xs);
}

.emotions-title {
  font-family: var(--font-display);
  font-size: var(--text-display);
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: var(--text-letter-spacing-tight);
  margin-bottom: var(--space-sm);
}

.emotions-subtitle {
  font-size: var(--text-body);
  color: var(--color-ink-muted);
  font-family: var(--font-display);
}

/* ===== Seven Characters Display ===== */
.chars-display {
  display: flex;
  justify-content: center;
  align-items: baseline;
  gap: var(--space-md) var(--space-xl);
  flex-wrap: wrap;
  padding: var(--space-2xl) 0;
  margin-bottom: var(--space-2xl);
  position: relative;
}

.chars-display::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 25%;
  right: 25%;
  height: 1px;
  background: linear-gradient(to right, transparent, var(--color-rule), transparent);
}

.char-block {
  text-align: center;
  transition: transform var(--duration-normal) var(--ease-out-expo);
}

.char-block:hover {
  transform: translateY(-4px);
}

.char-main {
  display: block;
  font-family: var(--font-display);
  font-weight: 700;
  color: var(--color-ink);
  line-height: 1.1;
}

.char-sub {
  display: block;
  font-size: var(--text-caption);
  color: var(--color-ink-faint);
  font-style: italic;
  margin-top: var(--space-2xs);
}

/* Staggered sizes for visual rhythm */
.char-0 .char-main { font-size: 3.5rem; }
.char-1 .char-main { font-size: 2.8rem; color: var(--color-cinnabar); }
.char-2 .char-main { font-size: 2.4rem; }
.char-3 .char-main { font-size: 4rem; }
.char-4 .char-main { font-size: 2.6rem; }
.char-5 .char-main { font-size: 3rem; }
.char-6 .char-main { font-size: 2.2rem; }

/* ===== Two-column body ===== */
.emotions-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3xl);
  align-items: start;
}

.text-heading {
  font-family: var(--font-display);
  font-size: var(--text-heading);
  font-weight: 700;
  color: var(--color-ink);
  margin-bottom: var(--space-md);
  letter-spacing: var(--text-letter-spacing-tight);
  padding-bottom: var(--space-sm);
  border-bottom: 2px solid var(--color-cinnabar);
  display: inline-block;
}

.text-paragraph {
  font-size: var(--text-body);
  color: var(--color-ink-soft);
  line-height: 2.1;
  margin-bottom: var(--space-lg);
}

.text-em {
  color: var(--color-cinnabar);
  font-weight: 500;
}

/* Emotion-organ mapping */
.text-mapping {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
  margin-top: var(--space-md);
}

.mapping-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--color-surface);
  border: 1px solid var(--color-rule-light);
  border-radius: 2px;
  font-size: var(--text-small);
}

.mapping-emotion {
  font-family: var(--font-display);
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 1px;
  color: white;
  font-size: 0.8rem;
}

.emotion-fire  { background: #C23B32; }
.emotion-wood  { background: #5C7A4A; }
.emotion-metal { background: #9B8A7E; }
.emotion-earth { background: #B8975A; }
.emotion-water { background: #5A7FA0; }

.mapping-arrow {
  color: var(--color-ink-faint);
  font-size: 0.7rem;
}

.mapping-organ {
  color: var(--color-ink-muted);
  font-size: 0.8rem;
}

/* ===== Overcoming Diagram ===== */
.overcoming-diagram {
  margin-top: var(--space-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.cycle-svg {
  width: 240px;
  height: 240px;
}

.cycle-char {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 700;
  fill: var(--color-ink);
}

.cycle-caption {
  margin-top: var(--space-sm);
  font-family: var(--font-display);
  font-size: var(--text-small);
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-medium);
  text-align: center;
}

/* ===== 穴位学习资源 Banner ===== */
.learn-banner {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: var(--space-2xl) var(--page-gutter) var(--space-3xl);
  border-bottom: 1px solid var(--color-rule-light);
}

.learn-header {
  text-align: center;
  margin-bottom: var(--space-lg);
}

.learn-label {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-label);
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-wide);
  margin-bottom: var(--space-xs);
}

.learn-heading {
  font-family: var(--font-display);
  font-size: var(--text-display);
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: var(--text-letter-spacing-tight);
  margin-bottom: var(--space-sm);
}

.learn-intro {
  font-size: var(--text-body);
  color: var(--color-ink-muted);
  max-width: 520px;
  margin: 0 auto;
  line-height: 1.7;
}

.learn-link {
  display: block;
  max-width: 640px;
  margin: 0 auto;
  background: var(--color-surface);
  border: 1px solid var(--color-rule);
  border-radius: 3px;
  padding: var(--space-lg) var(--space-xl);
  transition: all var(--duration-normal) var(--ease-out-expo);
  text-decoration: none;
}

.learn-link:hover {
  border-color: var(--color-herb-soft);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.learn-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-lg);
}

.learn-left {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  flex: 1;
}

.learn-icon {
  color: var(--color-herb);
  flex-shrink: 0;
}

.learn-text {
  min-width: 0;
}

.learn-title {
  font-family: var(--font-display);
  font-size: var(--text-subhead);
  font-weight: 600;
  color: var(--color-ink);
  margin-bottom: 2px;
}

.learn-desc {
  font-size: var(--text-small);
  color: var(--color-ink-muted);
  line-height: 1.6;
}

.learn-arrow {
  font-size: var(--text-small);
  font-weight: 600;
  color: var(--color-cinnabar);
  white-space: nowrap;
  flex-shrink: 0;
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-cinnabar);
  border-radius: 2px;
  transition: all var(--duration-fast);
}

.learn-link:hover .learn-arrow {
  background: var(--color-cinnabar);
  color: white;
}

/* ===== HOW IT WORKS ===== */
.how-it-works {
  position: relative;
  padding: var(--space-3xl) var(--page-gutter) var(--space-4xl);
  max-width: var(--page-max);
  margin: 0 auto;
}

.hiw-header {
  text-align: center;
  margin-bottom: var(--space-2xl);
}

.hiw-label {
  display: block;
  font-family: var(--font-display);
  font-size: var(--text-label);
  color: var(--color-cinnabar);
  letter-spacing: var(--text-letter-spacing-wide);
  margin-bottom: var(--space-xs);
}

.hiw-title {
  font-family: var(--font-display);
  font-size: var(--text-display);
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: var(--text-letter-spacing-tight);
}

/* ===== STEP CARDS ===== */
.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-lg);
  position: relative;
}

.step-card {
  background: var(--color-surface);
  border: 1px solid var(--color-rule-light);
  padding: var(--space-xl) var(--space-lg);
  text-align: center;
  position: relative;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.step-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-rule);
}

.step-badge {
  font-family: var(--font-display);
  font-size: var(--text-caption);
  font-weight: 600;
  color: var(--color-ink-faint);
  letter-spacing: var(--text-letter-spacing-wide);
  margin-bottom: var(--space-md);
}

.step-icon {
  font-size: 2.2rem;
  margin-bottom: var(--space-md);
  line-height: 1;
}

.step-title {
  font-family: var(--font-display);
  font-size: var(--text-subhead);
  font-weight: 600;
  color: var(--color-ink);
  margin-bottom: var(--space-sm);
  letter-spacing: var(--text-letter-spacing-medium);
}

.step-desc {
  font-size: var(--text-small);
  color: var(--color-ink-muted);
  line-height: 1.8;
}

/* ===== CONNECTORS ===== */
.step-connectors {
  display: flex;
  justify-content: center;
  gap: calc(25% - 16px);
  position: absolute;
  top: 102px;
  left: 0;
  right: 0;
  pointer-events: none;
  z-index: 0;
}

.connector {
  width: 48px;
  height: 1px;
  background: var(--color-rule);
  position: relative;
}

.connector::after {
  content: '→';
  position: absolute;
  right: -8px;
  top: -9px;
  color: var(--color-rule);
  font-size: 0.7rem;
}

/* ===== FOOTER ===== */
.welcome-footer {
  padding: var(--space-xl) var(--page-gutter);
  text-align: center;
  font-size: var(--text-caption);
  color: var(--color-ink-faint);
  letter-spacing: var(--text-letter-spacing-medium);
  border-top: 1px solid var(--color-rule-light);
}

.footer-dot {
  margin: 0 var(--space-xs);
  opacity: 0.3;
}

/* ===== ANIMATIONS ===== */
.stagger-1 { animation: fadeSlideIn 0.6s var(--ease-out-expo) 0.1s both; }
.stagger-2 { animation: fadeSlideIn 0.6s var(--ease-out-expo) 0.25s both; }
.stagger-3 { animation: fadeSlideIn 0.7s var(--ease-out-expo) 0.4s both; }
.stagger-4 { animation: fadeSlideIn 0.7s var(--ease-out-expo) 0.55s both; }

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== RESPONSIVE ===== */
@media (max-width: 900px) {
  .steps-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-md);
  }

  .step-connectors { display: none; }

  .hero {
    padding-top: var(--space-2xl);
  }

  .hero-doctor {
    flex-direction: column;
    text-align: center;
  }

  .hero-quote {
    border-left: none;
    padding-left: 0;
    border-top: 2px solid var(--color-rule);
    padding-top: var(--space-md);
  }

  /* Emotions responsive */
  .emotions-body {
    grid-template-columns: 1fr;
    gap: var(--space-2xl);
  }

  .char-0 .char-main { font-size: 2.2rem; }
  .char-1 .char-main { font-size: 1.8rem; }
  .char-2 .char-main { font-size: 1.6rem; }
  .char-3 .char-main { font-size: 2.4rem; }
  .char-4 .char-main { font-size: 1.7rem; }
  .char-5 .char-main { font-size: 1.9rem; }
  .char-6 .char-main { font-size: 1.5rem; }

  .cycle-svg {
    width: 200px;
    height: 200px;
  }
}

@media (max-width: 540px) {
  .steps-grid {
    grid-template-columns: 1fr;
    gap: var(--space-md);
  }

  .step-card {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    text-align: left;
    gap: 0 var(--space-md);
    padding: var(--space-md) var(--space-lg);
  }

  .step-badge {
    grid-row: 1 / 3;
    display: flex;
    align-items: center;
    font-size: 1.2rem;
    margin-bottom: 0;
  }

  .step-icon {
    font-size: 1.4rem;
    margin-bottom: 0;
  }

  .step-title {
    font-size: var(--text-body);
    margin-bottom: 2px;
  }
}
</style>
