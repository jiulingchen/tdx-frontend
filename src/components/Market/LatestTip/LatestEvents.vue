<template>
  <div class="latest-tip-section">
    <h4 class="section-title">最新事项</h4>
    <div class="events-container">
      <!-- 最新公告 -->
      <div v-if="data.announcements?.length" class="event-category">
        <div class="event-category-header announcement-header">
          <span class="event-category-icon">📢</span>
          <h5 class="event-category-title">最新公告</h5>
          <div class="event-count-badge">{{ data.announcements.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.announcements" :key="i" class="event-item announcement-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>

      <!-- 最新报道 -->
      <div v-if="data.reports?.length" class="event-category">
        <div class="event-category-header report-header">
          <span class="event-category-icon">📰</span>
          <h5 class="event-category-title">最新报道</h5>
          <div class="event-count-badge">{{ data.reports.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.reports" :key="i" class="event-item report-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>

      <!-- 分红扩股 -->
      <div v-if="data.dividends?.length" class="event-category">
        <div class="event-category-header dividend-header">
          <span class="event-category-icon">💰</span>
          <h5 class="event-category-title">分红扩股</h5>
          <div class="event-count-badge">{{ data.dividends.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.dividends" :key="i" class="event-item dividend-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>

      <!-- 特别提示 -->
      <div v-if="data.specials?.length" class="event-category">
        <div class="event-category-header special-header">
          <span class="event-category-icon">⭐</span>
          <h5 class="event-category-title">特别提示</h5>
          <div class="event-count-badge">{{ data.specials.length }}</div>
        </div>
        <div class="event-list">
          <div v-for="(item, i) in data.specials" :key="i" class="event-item special-item">
            <div class="event-content-text">{{ item }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="./LatestEvents/index.js"></script>

<style scoped src="./LatestEvents/index.css"></style>