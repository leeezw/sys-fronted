<template>
  <div class="dashboard">
    <!-- Hero Stats Section -->
    <section class="hero-section">
      <div class="hero-grid">
        <div class="hero-card">
          <span class="hero-label">门店总数</span>
          <span class="hero-value">{{ storeCount }}<span class="hero-unit">家</span></span>
        </div>
        <div class="hero-card primary">
          <span class="hero-label">今日总营收</span>
          <span class="hero-value">¥42,850</span>
        </div>
        <div class="hero-card">
          <span class="hero-label">本月累计营收</span>
          <span class="hero-value">¥1,285,600</span>
        </div>
        <div class="hero-card">
          <span class="hero-label">今日客单数</span>
          <span class="hero-value">158<span class="hero-unit">单</span></span>
        </div>
        <!-- 今日业绩构成 -->
        <div class="hero-card breakdown-card">
          <span class="hero-label">今日业绩构成</span>
          <div class="breakdown-row">
            <div class="breakdown-item">
              <span class="breakdown-label">服务实收</span>
              <span class="breakdown-value">¥18,500</span>
            </div>
            <div class="breakdown-divider"></div>
            <div class="breakdown-item">
              <span class="breakdown-label">套餐销售</span>
              <span class="breakdown-value">¥15,800</span>
            </div>
            <div class="breakdown-divider"></div>
            <div class="breakdown-item">
              <span class="breakdown-label">卡项充值</span>
              <span class="breakdown-value">¥8,550</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Analytics Section -->
    <section class="analytics-section">
      <div class="analytics-grid">
        <!-- Revenue Trend -->
        <article class="card card-wide">
          <header class="card-header">
            <h2>营收走势</h2>
            <div class="tab-switcher">
              <button :class="{ active: trendPeriod === 'day' }" @click="changeTrendPeriod('day')">
                每日
              </button>
              <button
                :class="{ active: trendPeriod === 'week' }"
                @click="changeTrendPeriod('week')"
              >
                每周
              </button>
              <button
                :class="{ active: trendPeriod === 'month' }"
                @click="changeTrendPeriod('month')"
              >
                每月
              </button>
            </div>
          </header>
          <div class="card-body">
            <div class="chart-container" ref="trendChartRef"></div>
          </div>
        </article>

        <!-- Revenue Breakdown -->
        <article class="card">
          <header class="card-header">
            <h2>营业额构成</h2>
            <span class="card-badge">本月</span>
          </header>
          <div class="card-body centered">
            <div class="donut-chart" ref="compositionChartRef"></div>
            <div class="donut-legend">
              <div class="legend-item" v-for="item in composition" :key="item.name">
                <span class="legend-dot" :style="{ background: item.color }"></span>
                <span class="legend-text">{{ item.name }}</span>
                <span class="legend-value">{{ item.value }}%</span>
              </div>
            </div>
          </div>
        </article>

        <!-- Customer Insights -->
        <article class="card">
          <header class="card-header">
            <h2>客群画像</h2>
            <span class="card-badge">本月</span>
          </header>
          <div class="card-body">
            <div class="insight-row">
              <div class="insight-item">
                <div class="insight-chart" ref="memberChartRef"></div>
                <span class="insight-label">会员占比</span>
              </div>
              <div class="insight-item">
                <div class="insight-chart" ref="genderChartRef"></div>
                <span class="insight-label">女性占比</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Rankings Section -->
    <section class="rankings-section">
      <div class="rankings-grid">
        <!-- Hot Items -->
        <article class="card ranking-card">
          <header class="card-header">
            <h2>热销榜单</h2>
            <div class="tab-switcher">
              <button :class="{ active: tab === 'service' }" @click="tab = 'service'">服务</button>
              <button :class="{ active: tab === 'package' }" @click="tab = 'package'">套餐</button>
            </div>
          </header>
          <div class="card-body scrollable">
            <ul class="ranking-list">
              <li v-for="(item, i) in currentList" :key="i" class="ranking-item">
                <span class="rank" :class="'rank-' + (i + 1)">{{ i + 1 }}</span>
                <span class="name">{{ item.name }}</span>
                <span class="sales">{{ item.sales }}</span>
                <span class="revenue">¥{{ item.revenue }}</span>
              </li>
            </ul>
          </div>
        </article>

        <!-- Store Rankings -->
        <article class="card ranking-card">
          <header class="card-header">
            <h2>门店业绩</h2>
          </header>
          <div class="card-body scrollable">
            <ul class="ranking-list">
              <li v-for="(store, i) in stores" :key="i" class="ranking-item store-item">
                <span class="rank" :class="'rank-' + (i + 1)">{{ i + 1 }}</span>
                <div class="store-info">
                  <span class="store-name">{{ store.name }}</span>
                  <span class="store-manager">{{ store.manager }}</span>
                </div>
                <span class="store-orders">{{ store.orders }}单</span>
                <span class="store-revenue">¥{{ store.revenue }}</span>
              </li>
            </ul>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
defineOptions({ name: 'AdminDashboard' })
import { ref, computed, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getStoreCount } from '@/api/store'

const storeCount = ref(0)

const tab = ref('service')
const trendPeriod = ref('day')
const trendChartRef = ref(null)
const compositionChartRef = ref(null)
const memberChartRef = ref(null)
const genderChartRef = ref(null)
let trendChart = null

const composition = [
  { name: '服务实收', value: 45, color: '#0071E3' },
  { name: '套餐销售', value: 35, color: '#34C759' },
  { name: '卡项充值', value: 20, color: '#FF9500' },
]

const services = [
  { name: '资深设计师剪裁', sales: '1,250', revenue: '98,000' },
  { name: '施华蔻染后修护', sales: '680', revenue: '58,400' },
  { name: '头皮深层清洁SPA', sales: '420', revenue: '32,800' },
  { name: '高级烫发造型', sales: '156', revenue: '28,500' },
  { name: '男士精致修面', sales: '210', revenue: '12,600' },
  { name: '儿童趣味剪发', sales: '180', revenue: '6,800' },
  { name: '肩颈放松按摩', sales: '150', revenue: '5,800' },
  { name: '刘海精修服务', sales: '120', revenue: '3,600' },
]

const packages = [
  { name: '全年洗吹畅享卡', sales: '128', revenue: '128,000' },
  { name: '资生堂水润烫染套餐', sales: '85', revenue: '85,600' },
  { name: '头皮抗衰疗程(10次)', sales: '45', revenue: '68,500' },
  { name: '情侣洗剪吹体验卡', sales: '210', revenue: '21,000' },
  { name: '开业特惠染发券', sales: '150', revenue: '19,800' },
  { name: '夏季清爽护理卡', sales: '98', revenue: '18,600' },
  { name: '男士年度理容卡', sales: '60', revenue: '16,800' },
  { name: '亲子剪发套票', sales: '55', revenue: '12,500' },
]

const currentList = computed(() => (tab.value === 'service' ? services : packages))

const stores = [
  { name: '旗舰店 · 珠江新城', manager: '张三', orders: '1,240', revenue: '458,000' },
  { name: '北京路形象店', manager: '李四', orders: '980', revenue: '386,500' },
  { name: '天河城分店', manager: '王五', orders: '650', revenue: '256,000' },
  { name: '番禺万达店', manager: '赵六', orders: '480', revenue: '198,000' },
]

let charts = []

// 趋势图数据
const trendData = {
  day: {
    labels: ['1日', '5日', '10日', '15日', '20日', '25日', '30日'],
    data: [12000, 18000, 22000, 28000, 35000, 38000, 42000],
  },
  week: {
    labels: ['第1周', '第2周', '第3周', '第4周'],
    data: [85000, 120000, 156000, 180000],
  },
  month: {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
    data: [680000, 720000, 890000, 950000, 1100000, 1285000],
  },
}

function changeTrendPeriod(period) {
  trendPeriod.value = period
  updateTrendChart(period)
}

function updateTrendChart(period) {
  if (!trendChart) return
  const { labels, data } = trendData[period]
  trendChart.setOption({
    grid: { top: 20, right: 20, bottom: 30, left: 60 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#1D1D1F',
      borderColor: 'transparent',
      textStyle: { color: '#fff' },
      formatter: (params) => `${params[0].name}: ¥${params[0].value.toLocaleString()}`,
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#86868B' },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#F5F5F7' } },
      axisLabel: { color: '#86868B', formatter: (v) => (v >= 10000 ? v / 10000 + '万' : v) },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: data,
        lineStyle: { width: 3, color: '#0071E3' },
        itemStyle: { color: '#0071E3', borderWidth: 2, borderColor: '#fff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0,113,227,0.15)' },
            { offset: 1, color: 'rgba(0,113,227,0)' },
          ]),
        },
      },
    ],
  })
}

onMounted(() => {
  nextTick(() => {
    initCharts()
    fetchStoreCount()
    window.addEventListener('resize', () => charts.forEach((c) => c.resize()))
  })
})

async function fetchStoreCount() {
  try {
    const count = await getStoreCount()
    storeCount.value = count || 0
  } catch (error) {
    console.error('Failed to fetch store count:', error)
    storeCount.value = 0
  }
}

function initCharts() {
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
    charts.push(trendChart)
    updateTrendChart('day')
  }

  if (compositionChartRef.value) {
    const chart = echarts.init(compositionChartRef.value)
    charts.push(chart)
    chart.setOption({
      tooltip: {
        trigger: 'item',
        backgroundColor: '#1D1D1F',
        borderColor: 'transparent',
        textStyle: { color: '#fff' },
        formatter: '{b}: {c}% ({d}%)',
      },
      series: [
        {
          type: 'pie',
          radius: ['55%', '80%'],
          center: ['50%', '50%'],
          label: { show: false },
          itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 3 },
          data: composition.map((c) => ({
            value: c.value,
            name: c.name,
            itemStyle: { color: c.color },
          })),
        },
      ],
    })
  }

  if (memberChartRef.value) {
    const chart = echarts.init(memberChartRef.value)
    charts.push(chart)
    chart.setOption({
      series: [
        {
          type: 'pie',
          radius: ['60%', '85%'],
          startAngle: 90,
          label: {
            show: true,
            position: 'center',
            formatter: '68%',
            fontSize: 20,
            fontWeight: '600',
            color: '#1D1D1F',
          },
          data: [
            { value: 68, itemStyle: { color: '#34C759' } },
            { value: 32, itemStyle: { color: '#E5E5EA' } },
          ],
        },
      ],
    })
  }

  if (genderChartRef.value) {
    const chart = echarts.init(genderChartRef.value)
    charts.push(chart)
    chart.setOption({
      series: [
        {
          type: 'pie',
          radius: ['60%', '85%'],
          startAngle: 90,
          label: {
            show: true,
            position: 'center',
            formatter: '75%',
            fontSize: 20,
            fontWeight: '600',
            color: '#1D1D1F',
          },
          data: [
            { value: 75, itemStyle: { color: '#FF2D55' } },
            { value: 25, itemStyle: { color: '#E5E5EA' } },
          ],
        },
      ],
    })
  }
}
</script>

<style scoped>
/* ========================================
   APPLE-INSPIRED DESIGN SYSTEM
   ======================================== */

.dashboard {
  --apple-black: #1d1d1f;
  --apple-gray: #86868b;
  --apple-light: #f5f5f7;
  --apple-blue: #0071e3;
  --radius: 16px;
  --shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  height: 100%;
  padding: 20px;
  background: var(--apple-light);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, sans-serif;
  color: var(--apple-black);
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
  box-sizing: border-box;
}

/* ========== HERO SECTION ========== */
.hero-section {
  flex-shrink: 0;
}

.hero-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.hero-card {
  background: #fff;
  border-radius: var(--radius);
  padding: 24px 20px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.hero-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.hero-card.primary {
  background: linear-gradient(135deg, #1d1d1f 0%, #3a3a3c 100%);
  color: #fff;
}

.hero-card.primary .hero-label {
  color: rgba(255, 255, 255, 0.7);
}

.hero-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--apple-gray);
  margin-bottom: 8px;
}

.hero-value {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1;
}

.hero-unit {
  font-size: 14px;
  font-weight: 500;
  opacity: 0.6;
  margin-left: 2px;
}

/* Breakdown Card */
.breakdown-card {
  grid-column: span 1;
}

.breakdown-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.breakdown-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.breakdown-label {
  font-size: 11px;
  color: var(--apple-gray);
  margin-bottom: 4px;
}

.breakdown-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--apple-black);
}

.breakdown-divider {
  width: 1px;
  height: 32px;
  background: var(--apple-light);
}

/* ========== ANALYTICS SECTION ========== */
.analytics-section {
  flex: 2;
  min-height: 180px;
}

.analytics-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 16px;
  height: 100%;
}

.card {
  background: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--apple-light);
  flex-shrink: 0;
}

.card-header h2 {
  font-size: 15px;
  font-weight: 600;
  margin: 0;
}

.card-badge {
  font-size: 11px;
  font-weight: 500;
  color: var(--apple-gray);
  background: var(--apple-light);
  padding: 3px 8px;
  border-radius: 100px;
}

.card-body {
  padding: 16px 20px;
  flex: 1;
  min-height: 0;
}

.card-body.centered {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.card-body.scrollable {
  overflow: hidden;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 180px;
}

.donut-chart {
  width: 140px;
  height: 140px;
  flex-shrink: 0;
}

.donut-legend {
  margin-top: 16px;
  width: 100%;
}

.legend-item {
  display: flex;
  align-items: center;
  padding: 6px 0;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
}

.legend-text {
  flex: 1;
  font-size: 13px;
  color: var(--apple-gray);
}

.legend-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--apple-black);
}

.insight-row {
  display: flex;
  gap: 20px;
  height: 100%;
  align-items: center;
}

.insight-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.insight-chart {
  width: 90px;
  height: 90px;
}

.insight-label {
  margin-top: 8px;
  font-size: 12px;
  color: var(--apple-gray);
}

/* ========== RANKINGS SECTION ========== */
.rankings-section {
  flex: 2;
  min-height: 150px;
}

.rankings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  height: 100%;
}

.ranking-card {
  display: flex;
  flex-direction: column;
}

.tab-switcher {
  display: flex;
  background: var(--apple-light);
  border-radius: 8px;
  padding: 3px;
}

.tab-switcher button {
  background: transparent;
  border: none;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 500;
  color: var(--apple-gray);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-switcher button.active {
  background: #fff;
  color: var(--apple-black);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.ranking-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.ranking-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--apple-light);
}

.ranking-item:last-child {
  border-bottom: none;
}

.rank {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--apple-light);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--apple-gray);
  margin-right: 14px;
  flex-shrink: 0;
}

.rank.rank-1 {
  background: #ffe5b4;
  color: #b8860b;
}
.rank.rank-2 {
  background: #e8e8e8;
  color: #6b6b6b;
}
.rank.rank-3 {
  background: #ffe4d6;
  color: #cd853f;
}

.name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: var(--apple-black);
}

.sales {
  font-size: 13px;
  color: var(--apple-gray);
  margin-right: 20px;
}

.revenue {
  font-size: 14px;
  font-weight: 600;
  color: var(--apple-black);
  min-width: 70px;
  text-align: right;
}

.store-item {
  gap: 10px;
}

.store-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.store-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--apple-black);
}

.store-manager {
  font-size: 12px;
  color: var(--apple-gray);
  margin-top: 2px;
}

.store-orders {
  font-size: 13px;
  color: var(--apple-gray);
  min-width: 50px;
  text-align: center;
}

.store-revenue {
  font-size: 14px;
  font-weight: 600;
  color: var(--apple-blue);
  min-width: 80px;
  text-align: right;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 1400px) {
  .hero-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .analytics-grid {
    grid-template-columns: 1fr 1fr;
  }
  .analytics-grid .card:first-child {
    grid-column: 1 / 3;
  }
  .rankings-grid {
    grid-template-columns: 1fr;
  }
  .dashboard {
    height: auto;
    overflow: auto;
  }
}
</style>
