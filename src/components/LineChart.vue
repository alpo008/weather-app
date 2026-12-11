<template>
  <Line
    id="history_chart"
    :options="chartOptions"
    :data="history"
    :key="type"
    width="100vw"
  />
</template>

<script>
import { Line } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, Filler } from 'chart.js';
import defaultChartOptions from './defaultChartOptions';

ChartJS.register(Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, Filler)

export default {
  name: 'LineChart',
  components: { Line },
  props: ['history', 'type'],
  data() {
    return {
    }
  },
  beforeCreate(){
  },
  mounted() {
  },
  computed: {
    chartOptions() {
      // Глубокая копия: гарантирует, что defaultChartOptions никогда не мутируется!
      const options = structuredClone(defaultChartOptions);
      options.scales.x.ticks.callback = function(value) {
        const label = this.getLabelForValue(value);
        return label ? label.split(' ')[0] : '';
      };

      switch(this.type) {
        case 'pressure':
          options.scales.y = {
            ...options.scales.y, // сохраняем базовые ticks (цвет и шрифт) из defaultChartOptions!
            beginAtZero: false,
            grace: '10%',
            grid: {
              color: (ctx) => (ctx.tick && ctx.tick.value === 750 ? 'rgba(52, 211, 153, 0.45)' : 'rgba(255, 255, 255, 0.08)'),
              lineWidth: (ctx) => (ctx.tick && ctx.tick.value === 750 ? 1.5 : 1)
            }
          };
          break;

        case 'wind':
          options.plugins.tooltip.callbacks = {
            afterBody: (items) => {
              const windItem = items[1] || items[0];
              if (!windItem) return '';

              let direction = windItem?.dataset?.directions[windItem.dataIndex];
              let rumb = windItem?.dataset?.rumbs[windItem.dataIndex];
              let unit = windItem?.dataset?.directionUnit;
              let label = windItem?.dataset?.directionLabel;

              // Если датчик не передал направление в этой точке — ничего не выводим
              if (direction == null && rumb == null) return '';

              return label + ' : ' + rumb + ' (' + direction +
                ' ' + unit + ')';
            }
          };
          break;

        case 'water_temperature':
          options.scales.y = {
            ...options.scales.y, // сохраняем базовые ticks из defaultChartOptions!
            min: 0,
            grid: {
              color: (ctx) => {
                if (ctx.tick && ctx.tick.value === 4) {
                  return 'rgba(6, 182, 212, 0.4)';
                }
                return 'rgba(255, 255, 255, 0.08)';
              }
            }
          };
          break;

          case 'ice_thickness':
            options.scales.y = {
              ...options.scales.y,
              min: 0,
              ticks: {
                ...options.scales.y?.ticks,
                stepSize: 1 // Гарантирует, что тик "7" точно будет на оси Y при росте льда!
              },
              grid: {
                color: (ctx) => {
                  if (ctx.tick && ctx.tick.value === 8) {
                    return 'rgba(245, 158, 11, 0.55)'; // Сигнальный янтарный (или 'rgba(244, 63, 94, 0.5)' для красного)
                  }
                  return 'rgba(255, 255, 255, 0.08)';
                },
                lineWidth: (ctx) => (ctx.tick && ctx.tick.value === 8 ? 1.5 : 1)
              }
            };
            break;
      }
      return options;
    }
  }
}
</script>

<style scoped>
#history_chart {
  width: 100% !important;
  max-height: calc(100dvh - 100px); 
  background-image: radial-gradient(circle, #4A4A4A 0%, #414151 70%, #0D0D0D 100%);
}
</style>