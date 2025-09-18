<template>
  <div class="events" v-if="events">
    <section v-if="events.announcements && events.announcements.length">
      <h5><span class="badge badge-info">公告</span> 最新公告</h5>
      <ul>
        <li v-for="(item, i) in events.announcements" :key="'a-'+i">{{ item }}</li>
      </ul>
    </section>
    <section v-if="events.reports && events.reports.length">
      <h5><span class="badge">报道</span> 最新报道</h5>
      <ul>
        <li v-for="(item, i) in events.reports" :key="'r-'+i">{{ item }}</li>
      </ul>
    </section>
    <section v-if="events.dividends && events.dividends.length">
      <h5><span class="badge badge-success">分红</span> 分红扩股与未来事项</h5>
      <ul>
        <li v-for="(item, i) in events.dividends" :key="'d-'+i">{{ item }}</li>
      </ul>
    </section>
    <section v-if="events.specials && events.specials.length">
      <h5><span class="badge badge-warning">提示</span> 特别提醒与其它</h5>
      <ul>
        <li v-for="(item, i) in events.specials" :key="'s-'+i">{{ item }}</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
interface LatestEvents {
  announcements?: string[]
  reports?: string[]
  dividends?: string[]
  specials?: string[]
}

const props = defineProps<{ events?: LatestEvents }>()
</script>

<style scoped>
.events { margin-top: 10px; display: grid; gap: 10px; }
section { border: 1px solid var(--el-border-color-lighter); border-radius: 8px; padding: 10px 12px; background: var(--el-fill-color-blank); }
h5 { margin: 0 0 6px; font-size: 13px; color: var(--el-text-color-secondary); font-weight: 700; display: flex; align-items: center; gap: 6px; }
ul { margin: 0; padding-left: 16px; }
li { line-height: 1.6; }
.badge { display: inline-block; font-size: 11px; padding: 2px 6px; border-radius: 999px; background: var(--el-fill-color); border: 1px solid var(--el-border-color-lighter); }
.badge-info { background: #eef5ff; border-color: #cfe1ff; color: #1f5fbf; }
.badge-success { background: #eefaf0; border-color: #cfeeda; color: #1a7f37; }
.badge-warning { background: #fff7e6; border-color: #ffe1b8; color: #ad6800; }
</style> 