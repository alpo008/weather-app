<template>
  <v-layout class="flex-column">
    <v-theme-provider :theme="settings.themeLight ? 'light' : 'dark'">
      <v-app-bar density="compact" v-if="authorized && onLine && !serverUnavailable">
        <v-app-bar-nav-icon variant="text" class="toggler" @click.stop="drawer = !drawer">
          &equiv;
        </v-app-bar-nav-icon>
<v-toolbar-title class="ticker" v-if="news_ticker?.length">
  <div 
    class="ticker-track" 
    :style="{ animationDuration: `${Math.max(12, news_ticker.length * 0.22)}s` }"
  >
    <span class="ticker-item">{{ news_ticker }}</span>
    <span class="ticker-item" aria-hidden="true">{{ news_ticker }}</span>
  </div>
</v-toolbar-title>
      </v-app-bar>
      <v-navigation-drawer
        v-model="drawer"
        temporary
        :location="$vuetify.display.mobile ? 'bottom' : undefined"
        class="pt-1"
        width="310"
      >
        <v-list>
          <v-list-item>
            <v-btn class="w-100"  
              @click="startMeteo" 
              style="justify-content: start;"
            >
              {{ showMeteo ? _t('Webcam') : _t('Weather station') }}
            </v-btn>
          </v-list-item>
          <v-list-item>
            <v-btn class="w-100" 
              @click="changeTheme()"
              style="justify-content: start;"
            >
             {{ _t(settings.themeLight ? 'Dark theme' : 'Light theme')}}
            </v-btn>
          </v-list-item>
          <v-list-item>
            <v-btn class="w-100" 
              @click="changeLanguage"
              style="justify-content: start;"
            >
             {{ settings.language === 'ru-RU' ? 'English' : 'Русский' }}
            </v-btn>
          </v-list-item>
          <v-divider></v-divider>
          <v-list-item>
            <v-btn class="w-100" @click="switchOff" style="justify-content: start;">
             {{ _t('Exit')}}
            </v-btn>
          </v-list-item>
        </v-list>
      </v-navigation-drawer>
      <v-card
        class="mx-auto text-center mt-12 rounded-0"
        :subtitle="_t('Updated at') + ' : ' + updated_at"
        style="width:-webkit-fill-available;" 
        v-if="showMeteo && authorized && onLine && !serverUnavailable"
        :color="settings.themeLight ? '#f1f5f9' : '#121418'"
      >
        <template v-slot:title>
          <span class="font-weight-black">{{ _t('Our weather station') }}</span>
        </template>
        <v-card-text class="pa-1">
        <div class="weather">
          <div> 
            <div class="weather-grid" v-if="!chartMode">
            <!-- Карточка: Температура -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
            >
              <div class="d-flex flex-grow-1 flex-nowrap justify-space-between">
                <div class="temp-box">
                  <div class="link-icon-left chart-link" 
                    @click="showChart('temperature')" 
                    :title="_t('Show chart')"
                  >
                  </div>
                  <div class="font-weight-medium">
                    {{ _t('Temperature') }}
                  </div>
                  <div class="wx-parameter">
                    {{ temperature_out }} 
                    <span class="text-unit">
                      {{ temperature_unit }}
                    </span>
                  </div>
                  <div>
                    {{ _t('Feels like') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ feels_like }} {{ feels_like_unit }}
                    </span>
                  </div>
                </div>
                <div class="temp-box">
                  <div class="link-icon-left chart-link" 
                    @click="showChart('humidity')" 
                    :title="_t('Show chart')"
                  >
                  </div>
                  <div class="font-weight-medium">
                    {{ _t('Humidity') }}
                  </div>
                  <div class="wx-parameter">
                    {{ humidity }} 
                    <span class="text-unit">
                      {{ humidity_unit }}
                    </span>
                  </div>
                  <div>
                    {{ _t('Dew point') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ dew_point }} {{ dew_point_unit }}
                    </span>
                  </div>
                </div>
              </div>
            </v-sheet>
            <!-- Карточка: Давление -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
            >
              <div class="link-icon-left chart-link pt-l-4" 
                @click="showChart('pressure')" 
                :title="_t('Show chart')"
              >
              </div>
              <div class="font-weight-medium">
                {{ _t('Pressure') }} 
              </div>
              <div class="d-flex flex-grow-1 flex-nowrap justify-space-between">
                <div class="temp-box">
                  <div>
                    {{ _t('Absolute') }}
                  </div>
                  <div class="wx-parameter">
                    {{ pressure_abs }}
                    <span class="text-unit">
                      {{ pressure_unit }}
                    </span>
                  </div>
                </div>
                <div class="temp-box">
                  <div>
                    {{ _t('Relative') }}
                  </div>
                  <div class="wx-parameter">
                    {{ pressure_rel }}
                    <span class="text-unit">
                      {{ pressure_unit }}
                    </span>
                  </div>
                </div>
              </div>
            </v-sheet>
            <!-- Карточка: Солнце и УФ -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
            >
              <div class="link-icon-left chart-link pt-l-4" 
                @click="showChart('solar')" 
                :title="_t('Show chart')"
              >
              </div>
              <div class="font-weight-medium">
                {{ _t('Solar and UVI') }}
              </div>
              <div class="d-flex flex-grow-1 flex-nowrap justify-space-between">
                <div class="temp-box">
                  <div>
                    {{ _t('Illuminance') }}
                  </div>
                  <div class="wx-parameter">
                    {{ solar_rounded.value }}
                    <span class="text-unit">
                      {{ solar_rounded.unit }}
                    </span>
                  </div>
                </div>
                <div class="temp-box">
                  <div>
                    {{ _t('UVI') }}
                  </div>
                  <div class="wx-parameter">
                    {{ uvi }}
                    <span class="text-unit">
                      {{ uvi_unit }}
                    </span>
                  </div>
                </div>
              </div>
            </v-sheet>
            <!-- Карточка: Ветер -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
            >
              <div class="link-icon-left chart-link pt-l-4" 
                @click="showChart('wind')" 
                :title="_t('Show chart')"
              >
              </div>
              <div class="font-weight-medium">
                {{ _t('Wind') }}
              </div>
              <div class="d-flex flex-grow-1 flex-nowrap justify-space-between">
                <div class="temp-box">
                  <div>
                    {{ _t('Speed') }}
                  </div>
                  <div class="wx-parameter">
                    {{ wind_speed }}
                    <span class="text-unit">
                      {{ wind_speed_unit }}
                    </span>
                  </div>
                  <div class="wind-gust-small">
                    {{ _t('Gusts up to') }}
                    <span class="text-blue-custom">
                      {{ wind_gust }} {{ wind_speed_unit }}
                    </span>
                  </div>
                </div>
                <div class="temp-box height130 wind-dir-container" v-if="!!wind_arrow_style">
                  <div class="wind-arrow" :style="wind_arrow_style"></div>
                  <div class="wx-parameter wind-dir-text" style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    {{ wind_direction }} {{ wind_direction_unit }}
                    <p class="wind-rumb">{{ wind_rumb }}</p>
                  </div>
                </div>
                <div class="temp-box wind-gust-large">
                  <div>
                    {{ _t('Gusts up to') }}
                  </div>
                  <div class="wx-parameter">
                    {{ wind_gust }}
                    <span class="text-unit">
                      {{ wind_speed_unit }}
                    </span>
                  </div>
                </div>
              </div>
            </v-sheet>
            <!-- Карточка: Дождь -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
            >
              <div
                class="link-icon-left chart-link"
                @click="showChart('rainfall')"
                :title="_t('Show chart')"
              ></div>
              <div class="text-subtitle-2 font-weight-bold text-medium-emphasis mb-2">
                {{ _t('Rain') }}
              </div>

              <div class="d-flex flex-nowrap justify-space-around align-center">
                <div class="temp-box px-2">
                  <div class="text-caption text-medium-emphasis">{{ _t('Per hour') }}</div>
                  <div class="wx-parameter text-h5 font-weight-bold mb-2">
                    {{ rain_hour }} <span class="text-unit text-body-2">{{ rain_unit }}</span>
                  </div>
                  <div class="text-caption text-medium-emphasis">{{ _t('Per day') }}</div>
                  <div class="wx-parameter text-h5 font-weight-bold">
                    {{ rain_day }} <span class="text-unit text-body-2">{{ rain_unit }}</span>
                  </div>
                </div>

                <v-divider vertical class="mx-2"></v-divider>

                <div class="temp-box px-2 text-body-2" style="min-width: 140px;">
                  <div class="d-flex justify-space-between py-1">
                    <span class="text-medium-emphasis">{{ _t('Weekly') }}:</span>
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ rain_week }} {{ rain_unit }}
                    </span>
                  </div>
                  <div class="d-flex justify-space-between py-1">
                    <span class="text-medium-emphasis">{{ _t('Monthly') }}:</span>
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ rain_month }} {{ rain_unit }}
                    </span>
                  </div>
                  <div class="d-flex justify-space-between py-1">
                    <span class="text-medium-emphasis">{{ _t('Yearly') }}:</span>
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ rain_year }} {{ rain_unit }}
                    </span>
                  </div>
                </div>
              </div>
            </v-sheet>
            <!-- Карточка: Вода -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
              v-if="hydrometry_is_ready && (show_water_temperature || show_water_level)"
            >
              <div class="font-weight-medium">
                {{ _t('Water') }} 
              </div>
              <div class="d-flex flex-grow-1 flex-nowrap justify-space-between">
                <div class="temp-box" v-if="show_water_temperature">
                  <div class="link-icon-left link-icon-top chart-link pt-l-4" 
                    @click="showChart('water_temperature')" 
                    :title="_t('Show chart')"
                  >
                  </div>
                  <div class="font-weight-medium">
                    {{ _t('Temperature') }}
                  </div>
                  <div class="wx-parameter">
                    {{ water_temperature }} 
                    <span class="text-unit">
                      {{ temperature_unit }}
                    </span>
                  </div>
                  <div class="changes-block" v-if="water_temperature_per_day !== null">
                    {{ _t('Per day') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ water_temperature_per_day }} {{ water_temperature_unit }}
                    </span>
                  </div>
                  <div class="changes-block" v-if="water_temperature_per_week !== null">
                    {{ _t('Per week') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ water_temperature_per_week }} {{ water_temperature_unit }}
                    </span>
                  </div>
                  <div class="changes-block" v-if="water_temperature_per_month !== null">
                    {{ _t('Per month') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ water_temperature_per_month }} {{ water_temperature_unit }}
                    </span>
                  </div>
                </div>

                <div class="temp-box" v-if="show_water_level">
                  <div class="link-icon-right link-icon-top chart-link" 
                    @click="showChart('water_level')" 
                    :title="_t('Show chart')"
                  >
                  </div>
                  <div class="font-weight-medium">
                    {{ _t('Level') }}
                  </div>
                  <div class="wx-parameter">
                    {{ water_level }} 
                    <span class="text-unit">
                      {{ water_level_unit }}
                    </span>
                  </div>
                  <div class="changes-block" v-if="water_level_per_day !== null">
                    {{ _t('Per day') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ water_level_per_day }} {{ water_level_unit }}
                    </span>
                  </div>
                  <div class="changes-block" v-if="water_level_per_week !== null">
                    {{ _t('Per week') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ water_level_per_week }} {{ water_level_unit }}
                    </span>
                  </div>
                  <div class="changes-block" v-if="water_level_per_month !== null">
                    {{ _t('Per month') }}
                    <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                      {{ water_level_per_month }} {{ water_level_unit }}
                    </span>
                  </div>
                </div>
              </div>
            </v-sheet>

            <!-- Карточка: Лёд -->
            <v-sheet
              rounded="lg"
              border
              elevation="1"
              class="pa-2 flex-grow-1 position-relative"
              :color="settings.themeLight ? '#ffffff' : '#1e2229'"
              v-if="hydrometry_is_ready && show_ice_thickness"
            >
              <div class="font-weight-medium">
                {{ _t('Ice thickness') }} 
              </div>
              <div class="d-flex flex-grow-1 flex-nowrap justify-space-between">
                <div class="temp-box" v-if="show_ice_thickness">
                  <div class="link-icon-left link-icon-top chart-link pt-l-4" 
                    @click="showChart('ice_thickness')" 
                    :title="_t('Show chart')"
                  >
                  </div>

                  <div class="d-flex flex-nowrap justify-space-around align-center">
                    <div class="temp-box px-2">
                      <div class="text-caption text-medium-emphasis" 
                        v-if="!!ice_thickness_local"
                      >
                        {{ _t('Measured') }} 
                        <span v-if="!!ice_thickness_local_date" style="display:inline-block;">
                          &nbsp; {{ '   ( ' + ice_thickness_local_date + ' ) '}}
                        </span>
                      </div>
                      <div class="wx-parameter text-h5 font-weight-bold mb-2" 
                        v-if="!!ice_thickness_local"
                      >
                        {{ ice_thickness_local }} 
                        <span class="text-unit text-body-2">{{ ice_thickness_unit }}</span>
                      </div>
                      <div class="text-caption text-medium-emphasis" v-if="!!ice_thickness_external">
                        {{ _t('Third party') }}
                        <span v-if="!!ice_thickness_external_date" style="display:inline-block;">
                          &nbsp; {{ '   ( ' + ice_thickness_external_date + ' ) '}}
                        </span>
                      </div>
                      <div class="wx-parameter text-h5 font-weight-bold" 
                        v-if="!!ice_thickness_external"
                      >
                        {{ ice_thickness_external }} 
                        <span class="text-unit text-body-2">{{ ice_thickness_unit }}</span>
                      </div>
                    </div>

                    <v-divider vertical class="mx-2"></v-divider>

                    <div class="temp-box px-2 text-body-2" style="min-width: 140px;">
                      <div class="d-flex justify-space-between py-1" 
                        v-if="ice_thickness_per_day !== null"
                      >
                        <span class="text-medium-emphasis">{{ _t('Per day') }}:</span>
                        <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                          {{ ice_thickness_per_day }} {{ ice_thickness_unit }}
                        </span>
                      </div>
                      <div class="d-flex justify-space-between py-1"
                        v-if="ice_thickness_per_week !== null"
                      >
                        <span class="text-medium-emphasis">{{ _t('Per week') }}:</span>
                        <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                          {{ ice_thickness_per_week }} {{ ice_thickness_unit }}
                        </span>
                      </div>
                      <div class="d-flex justify-space-between py-1"
                        v-if="ice_thickness_per_month !== null"
                      >
                        <span class="text-medium-emphasis">{{ _t('Per month') }}:</span>
                        <span class="font-weight-bold" :class="settings.themeLight ? 'text-blue-darken-3' : 'text-light-blue-accent-2'">
                          {{ ice_thickness_per_month }} {{ ice_thickness_unit }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </v-sheet>
            </div>
            <!-- График -->
            <div v-if="chartMode && authorized" class="w-100 position-relative pt-2">
              <div class="d-flex justify-end mb-2">
                <v-btn
                  variant="tonal"
                  size="small"
                  rounded="pill"
                  @click="showChart(null)"
                  :title="_t('Close')"
                >
                  ✕ {{ _t('Close') }}
                </v-btn>
              </div>
              <div class="chart-wrapper">
                <LineChart :history="dataset" :type="chartType" :theme-light="settings.themeLight" />
              </div>
            </div>
          </div>
        </div>
        </v-card-text>
      </v-card>
      <!-- Карточка: Веб-камера -->
      <v-card
        v-if="!showMeteo && authorized && onLine && !serverUnavailable"
        class="text-center mt-12 rounded-0 pa-2"
        :color="settings.themeLight ? '#f1f5f9' : '#121418'"
      >
        <iframe
          :src="videoSrc"
          style="width: 100%; height: calc(100dvh - 68px); border-radius: 8px;"
          frameborder="0"
          allowfullscreen
        >
          {{ _t('Your browser does not support frames') }} !
        </iframe>
      </v-card>
      <!-- Карточка: Регистрация -->
      <v-card
        v-if="!authorized && onLine && !loader && !serverUnavailable"
        class="mx-auto mt-16 pa-6 rounded-lg"
        max-width="460"
        elevation="2"
        :color="settings.themeLight ? '#ffffff' : '#1e2229'"
      >
        <v-form @submit.prevent="register" class="text-center">
          <p class="text-h6 font-weight-black mb-4">{{ _t('Application registration') }}</p>
          <v-text-field
            :label="_t('Application key')"
            type="text"
            variant="outlined"
            v-model="app_key"
            :error-messages="errors.app_key"
          ></v-text-field>
          <v-btn color="primary" size="large" block class="mt-2" type="submit">
            {{ _t('Register') }}
          </v-btn>
        </v-form>
        <p class="text-caption text-medium-emphasis mt-6 text-justify">
          {{ _t("This application is provided 'as is'. The developer is not liable for any direct or indirect damages arising from the use or inability to use this application. We do not guarantee that the application will function uninterrupted or error-free") }}.
        </p>
      </v-card>
      <!-- Карточка: Ошибка подключения -->
      <v-card
        v-if="!onLine || serverUnavailable"
        class="mx-auto mt-16 pa-6 rounded-lg"
        max-width="460"
        elevation="2"
        :color="settings.themeLight ? '#ffffff' : '#1e2229'"
        :subtitle="onLine ? _t('Server is unavailable. Please try again later') : 
          _t('Please check your internet connection and restart the app')"
        :title="_t('Offline')"
      >
        <template v-slot:actions>
          <v-btn :text="_t('Close')" @click="switchOff"></v-btn>
        </template>
      </v-card>

      <v-overlay
        :model-value="loader"
        class="align-center justify-center"
      >
        <v-progress-circular
          color="primary"
          size="64"
          indeterminate
        ></v-progress-circular>
    </v-overlay>
    </v-theme-provider>
  </v-layout>
</template>

<script lang="ts">
  // cordova build android --release -- --packageType=apk
  import axios from "axios";
  import CONFIG from "./config.ts";
  import TRANSLATIONS from "./translations.ts";
  import moment from "moment/dist/moment";
  import LineChart from "./components/LineChart.vue";

  const isEmpty = obj => [Object, Array].includes((obj || {}).constructor) && !Object.entries((obj || {})).length;

  const STORAGE = window.localStorage;


  const HISTORY_UPDATES_INTERVAL = 7200000;  //TODO 2 hours
  const WEATHER_UPDATES_INTERVAL = CONFIG.weatherUpdatesInterval;

  const  onDeviceReady = () => {
    STORAGE.setItem('device', JSON.stringify(device));
  }
  document.addEventListener("deviceready", onDeviceReady, false);

  const findOrFail = (obj, path) => {
    if (isEmpty(obj) || !path.length) {
      return null;
    }
    let pathArr = path.split('.');
    for (let i=0; i < pathArr.length; i++ ) {
      if (isEmpty(obj) || typeof obj[pathArr[i]] === 'undefined') {
        return null;
      } else {
        obj = obj[pathArr[i]];
      }
    }
    return obj;      
  }

  export default {
    name: "GlobusMeteo",
    components: { LineChart },
    data() {
      return {
        wxData: null,
        historyData: null,
        hydrometryData: null,
        timer: '',
        updated_at: "",
        showMeteo: false,
        chartMode: false,
        chartType: 'default',
        dataset: null,
        settings: {
          themeLight: false,
          language: 'en-US'
        },
        drawer: false,
        news_ticker: '',
        news_image: null,
        loader: false,
        videoSrc: CONFIG.liveCameraSrc,
        authorized: false,
        app_key: '',
        device: null,
        regData: {},
        errors: {},
        networkError: {},
        deviceIsOnline: true,
        appVersion: __APP_VERSION__
      }
    },
    async mounted() {
      this.updateSettings();
      this.setLanguage();

      this.updateConnectionStatus();

      document.addEventListener('online', this.updateConnectionStatus, false);
      document.addEventListener('offline', this.updateConnectionStatus, false);
      window.addEventListener('online', this.updateConnectionStatus);
      window.addEventListener('offline', this.updateConnectionStatus);

      document.addEventListener('resume', this.handleAppResume, false);
      document.addEventListener('visibilitychange', this.handleAppResume);

      if (this.onLine) {
        if(!this.authorized) {
          await this.auth();
        }
        if (this.authorized) {
          this.startMeteo();
          this.getNews();
        }
      }
      console.log(this.appVersion)
    },
    beforeUnmount() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      document.removeEventListener('online', this.updateConnectionStatus, false);
      document.removeEventListener('offline', this.updateConnectionStatus, false);
      window.removeEventListener('online', this.updateConnectionStatus);
      window.removeEventListener('offline', this.updateConnectionStatus);

      document.removeEventListener('resume', this.handleAppResume, false);
      document.removeEventListener('visibilitychange', this.handleAppResume);
    },
    methods: {
      async getWxData() {
        this.loader = true;
        this.networkError = {};
        try {
          const response = await axios(CONFIG.weatherUrl);
          this.wxData = response.data.all.data;
          this.updated_at = new Date().toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          });
          this.updateHistory(response.data.history);
          this.updateHydrometry(response.data.hydrometry);
        } catch (error) {
          this.networkError = error;
        }
        this.loader = false;
      },
      async getNews() {
        this.networkError = {};
        try {
          const response = await axios.post(CONFIG.newsUrl);
          this.news_image = findOrFail(response, 'data.active_stickers.0.attachments.0.media.path');
          let news_ticker_message = findOrFail(response, 'data.active_stickers.0.message');
          let news_ticker_source = findOrFail(response, 'data.active_stickers.0.contact_name');
          if (news_ticker_message) {
            this.news_ticker = `⚠️ ${news_ticker_source} : ${news_ticker_message}`;
          }
          if (this.news_image?.length) {
            this.news_image = this.news_image.replace('public', CONFIG.imgUrlReplacementString);
          }
        } catch (error) {
          this.networkError = error;
        }
      },
      updateHistory(payload) {
        this.historyData = JSON.parse(STORAGE.getItem('history'));
        if (!this.history_is_ready) {
          this.historyData = payload?.data;
          this.historyData.updated_at = Date.now();
          STORAGE.setItem('history', JSON.stringify(this.historyData));
        }
      },
      updateHydrometry(payload) {
          this.hydrometryData = payload;
      },
      setLanguage() {
        if (this.settings.language.length > 1) {
          document.documentElement.setAttribute('lang', this.settings.language.slice(0, 2));
        }
      },
      changeLanguage() {
        let current = this.settings.language.slice(0, 2).toLowerCase();
        if (current === 'en') {
          this.settings.language = 'ru-RU';
        }
        if (current === 'ru') {
          this.settings.language = 'en-US';
        }
        this.saveSettings();
        this.setLanguage();
      },
      changeTheme() {
        this.settings.themeLight = !this.settings.themeLight;
        this.saveSettings();
      },
      updateSettings() {
        this.device = JSON.parse(STORAGE.getItem('device'));
        let savedSettings = JSON.parse(STORAGE.getItem("localSettings"));
        if (isEmpty(savedSettings)) {
          this.saveSettings();
          savedSettings = JSON.parse(STORAGE.getItem("localSettings"));
        }
        Object.keys(this.settings).map((key, index) => {
          if (typeof savedSettings[key] !== 'undefined') {
            this.settings[key] = savedSettings[key];
          }
        });
      },
      _t(txt) {
        let current = TRANSLATIONS[this.settings.language];
        if (typeof current !== 'undefined') {
          return current[txt] ?? txt;
        }
        return txt;
      },
      startMeteo() {
        this.showMeteo = !this.showMeteo;
        if (this.timer) {
          clearInterval(this.timer);
          this.timer = null;
        }
        if (!!this.showMeteo) {
          this.getWxData();
          this.timer = setInterval(() => {
            if(this.onLine) {
              this.getWxData();
            }
          }, 300000);
          this.drawer = false;
        }
        this.showChart(null);
      },
      handleAppResume() {
        // Мгновенно обновляем погоду при разблокировке экрана / возврате в приложение
        if (this.showMeteo && this.onLine && !document.hidden) {
          this.getWxData();
        }
      },
      showChart(wx_param) {
        if (wx_param === null) {
          this.chartMode = false;
        } else {
          this.chartType = wx_param ?? 'default';
          switch (wx_param) {
            case 'temperature' :
              this.dataset = this.temperature_history;
              break;
            case "humidity":
              this.dataset = this.humidity_history;
              break;
            case "pressure":
              this.dataset = this.pressure_history;
              break;
            case "solar":
              this.dataset = this.solar_history;
              break;
            case "wind":
              this.dataset = this.wind_history;
              break;
            case "rainfall":
              this.dataset = this.rainfall_history;
              break;
            case "water_temperature":
              this.dataset = this.water_temperature_history;
              break;
            case "water_level":
              this.dataset = this.water_level_history;
              break;
            case "ice_thickness":
              this.dataset = this.ice_thickness_history;
              break;
            default:
              this.dataset = this.temperature_history;
          }
          this.chartMode = true;
        }
      },
      saveSettings() {
        STORAGE.setItem("localSettings", JSON.stringify(this.settings));
      },
      switchOff() {
        if(!!navigator.app) {
          navigator.app.exitApp();
        } else {
          setTimeout(() => {
            let ww = window.open(window.location, '_self'); 
            ww.close(); 
          }, 300);
        }
      },
      async auth() {
        this.networkError = {};
        if (isEmpty(this.device)) {
          this.device = structuredClone(CONFIG.defaultDevice);
        }
        this.loader = true;
        try {
          this.log('auth');
          const response = await axios(CONFIG.regUrl + '/' + this.device.uuid + '/' + CONFIG.appId);
          this.regData = response.data?.regData;
        } catch (error) {
          this.networkError = error;
        }
        this.loader = false;
        this.authorized = !isEmpty(this.regData?.customer);
      },
      async register() {
        if(!!this.app_key && this.device?.uuid) {
          try {
          this.log('register');
          this.errors = {};
          let url = CONFIG.regUrl + '/' + CONFIG.appId;
          let response = await axios.put(url, {
            app_key: this.app_key,
            device_uuid: this.device.uuid,
            device_serial: this.device.serial,
            app_id: CONFIG.appId
          });
          await this.auth();
          if (this.authorized) {
            this.startMeteo();
            this.getNews();
          }
        } catch(error)  {
          this.errors = findOrFail(error, 'response.data.errors');
        }
      }
     },
    log(action) {
      let data = Object.assign(this.device, {action: action, api_key: CONFIG.globusApiKey});
      axios.post(CONFIG.loggerUrl, data).then(r => {});
     },
     dirToRumb(dir) {
      let rumb = (dir / 1) + 11.25;
      if (rumb > 360) {
        rumb = rumb - 360;
      }
      let rumbs = {
        0 :'N', 
        1 : 'NNE', 
        2 : 'NE', 
        3 : 'ENE', 
        4 : 'E', 
        5 : 'ESE', 
        6 : 'SE', 
        7 : 'SSE', 
        8 : 'S', 
        9 : 'SSW', 
        10 : 'SW', 
        11 : 'WSW', 
        12 : 'W', 
        13 : 'WNW', 
        14 : 'NW', 
        15 : 'NNW'
      };
      return rumbs[Math.floor(rumb / 22.5)];
     },
     updateConnectionStatus() {
        if (typeof navigator !== 'undefined' && navigator.connection && window.Connection) {
          this.deviceIsOnline = navigator.connection.type !== window.Connection.NONE;
        } else {
          this.deviceIsOnline = window.navigator.onLine;
        }
      }
    },
    computed: {
      hydrometry_is_ready() {
        return !isEmpty(this.hydrometryData);
      },
      show_water_temperature() {
        return findOrFail(this.hydrometryData, 'display.temperature') === '1';
      },
      show_water_level() {
        return findOrFail(this.hydrometryData, 'display.level') === '1';
      },
      show_ice_thickness() {
        return findOrFail(this.hydrometryData, 'display.thickness') === '1';
      },
      temperature_out() {
        return findOrFail(this.wxData, 'outdoor.temperature.value');
      },
      temperature_unit() {
        return this.temperature_out !== null ? 
          this._t(findOrFail(this.wxData, 'outdoor.temperature.unit')) : 
          null;
      },
      pressure_abs() {
        return findOrFail(this.wxData, 'pressure.absolute.value');
      },
      pressure_rel() {
        return findOrFail(this.wxData, 'pressure.relative.value');
      },
      pressure_unit() {
        return this.pressure_abs !== null ? 
          this._t(findOrFail(this.wxData, 'pressure.absolute.unit')) : 
          null;
      },
      humidity() {
        return findOrFail(this.wxData, 'outdoor.humidity.value');
      },
      humidity_unit() {
        return this.humidity !== null ? 
          this._t(findOrFail(this.wxData, 'outdoor.humidity.unit')) : 
          null;
      },
      rain_hour() {
        return findOrFail(this.wxData, 'rainfall.1_hour.value');
      },
      rain_day() {
        return findOrFail(this.wxData, 'rainfall.daily.value');
      },
      rain_event() {
        return findOrFail(this.wxData, 'rainfall.event.value');
      },
      rain_week() {
        return findOrFail(this.wxData, 'rainfall.weekly.value');
      },
      rain_month() {
        return findOrFail(this.wxData, 'rainfall.monthly.value');
      },
      rain_year() {
        return findOrFail(this.wxData, 'rainfall.yearly.value');
      },
      rain_unit() {
        return this._t(findOrFail(this.wxData, 'rainfall.daily.unit'));
      },
      wind_direction() {
        return findOrFail(this.wxData, 'wind.wind_direction.value');
      },
      wind_gust() {
        return findOrFail(this.wxData, 'wind.wind_gust.value');
      },
      wind_speed() {
       return findOrFail(this.wxData, 'wind.wind_speed.value');
      },
      wind_direction_unit() {
        return this.wind_direction !== null ? 
          this._t(findOrFail(this.wxData, 'wind.wind_direction.unit')) : 
          null;
      },
      wind_speed_unit() {
        return this.wind_speed !== null ? 
          this._t(findOrFail(this.wxData, 'wind.wind_speed.unit')) : 
          null;
      },
      wind_arrow_style() {
        if (Boolean(this.wind_speed * 1) || Boolean(this.wind_gust * 1)) {
          return 'transform:rotate(' + this.wind_direction + 'deg)';
        }
        return null;
      },
      solar() {
        return findOrFail(this.wxData, 'solar_and_uvi.solar.value');
      },
      solar_unit() {
        return this.solar !== null ? 
          this._t(findOrFail(this.wxData, 'solar_and_uvi.solar.unit')) : 
          null;
      },
      uvi() {
        return findOrFail(this.wxData, 'solar_and_uvi.uvi.value');
      },
      uvi_unit() {
        return this.uvi !== null ? 
          this._t(findOrFail(this.wxData, 'solar_and_uvi.uvi.unit')) : 
          null;
      },
      dew_point() {
        return findOrFail(this.wxData, 'outdoor.dew_point.value');
      },
      dew_point_unit() {
        return this.dew_point !== null ? 
          this._t(findOrFail(this.wxData, 'outdoor.dew_point.unit')) : 
          null;
      },
      feels_like() {
        return findOrFail(this.wxData, 'outdoor.feels_like.value');
      },
      feels_like_unit() {
        return this.feels_like !== null ? 
          this._t(findOrFail(this.wxData, 'outdoor.feels_like.unit')) : 
          null;
      },
      solar_rounded() {
        let result = {
          value: this.solar,
          unit: this.solar_unit
        };
        if (this.solar > 5000) {
          result.value = (Math.round(this.solar / 100) / 10),
          result.unit = 'K' + this.solar_unit;
        }
        return result;
      },
      wind_rumb() {
        if (isNaN(this.wind_direction)) {
          return "";
        }
        return this.dirToRumb(this.wind_direction);
      },
      water_temperature() {
       return findOrFail(this.hydrometryData, 'current.temp_local') ??
        findOrFail(this.hydrometryData, 'current.temp_ext');
      },
      water_temperature_per_day() {
        let change = findOrFail(this.hydrometryData, 'perDay.temp');
        return change > 0 ? '+' + change : change;
      },
      water_temperature_per_week() {
        let change = findOrFail(this.hydrometryData, 'perWeek.temp');
        return change > 0 ? '+' + change : change;
      },
      water_temperature_per_month() {
        let change = findOrFail(this.hydrometryData, 'perMonth.temp');
        return change > 0 ? '+' + change : change;
      },
      water_temperature_unit() {
        return findOrFail(this.hydrometryData, 'tempUnit') ?? CONFIG.defaultTemperatureUnit;
      },
      water_level() {
       return (findOrFail(this.hydrometryData, 'current.level_headwater_iv') ??
        findOrFail(this.hydrometryData, 'current.level_local')) ?? 
        (findOrFail(this.hydrometryData, 'latest.level_headwater_iv') ??
        findOrFail(this.hydrometryData, 'latest.level_local'));
      },
      water_level_per_day() {
        let change = findOrFail(this.hydrometryData, 'perDay.level');
        return change > 0 ? '+' + change : change;
      },
      water_level_per_week() {
        let change = findOrFail(this.hydrometryData, 'perWeek.level');
        return change > 0 ? '+' + change : change;
      },
      water_level_per_month() {
        let change = findOrFail(this.hydrometryData, 'perMonth.level');
        return change > 0 ? '+' + change : change;
      },
      water_level_unit() {
        return this._t(findOrFail(this.hydrometryData, 'levelUnit') ?? CONFIG.defaultLevelUnit);
      },
      ice_thickness_local() {
       return findOrFail(this.hydrometryData, 'current.ice_thickness_local') ??
        findOrFail(this.hydrometryData, 'latest.ice_thickness_local');
      },
      ice_thickness_local_date() {
        let current = findOrFail(this.hydrometryData, 'current');
        let date;
        if (current?.ice_thickness_local) {
          date = current.updated_at ?? current.created_at;
        } else {
          let latest = findOrFail(this.hydrometryData, 'latest');
          if (latest?.ice_thickness_local) {
            date = latest?.ice_thickness_local_date;
          }
        }
        if (typeof date === 'string' && date.length) {
          return moment(date).format("DD.MM");
        }
        return '';
      },
      ice_thickness_external() {
       return findOrFail(this.hydrometryData, 'current.ice_thickness_ext') ??
        findOrFail(this.hydrometryData, 'latest.ice_thickness_ext');
      },
      ice_thickness_external_date() {
        let current = findOrFail(this.hydrometryData, 'current');
        let date;
        if (current?.ice_thickness_ext) {
          date = current.updated_at ?? current.created_at;
        } else {
          let latest = findOrFail(this.hydrometryData, 'latest');
          if (latest?.ice_thickness_ext) {
            date = latest?.ice_thickness_ext_date;
          }
        }
        if (typeof date === 'string' && date.length) {
          return moment(date).format("DD.MM");
        }
        return '';
      },
      ice_thickness_per_day() {
        let change = findOrFail(this.hydrometryData, 'perDay.ice_thickness');
        return change > 0 ? '+' + change : change;
      },
      ice_thickness_per_week() {
        let change = findOrFail(this.hydrometryData, 'perWeek.ice_thickness');
        return change > 0 ? '+' + change : change;
      },
      ice_thickness_per_month() {
        let change = findOrFail(this.hydrometryData, 'perMonth.ice_thickness');
        return change > 0 ? '+' + change : change;
      },
      ice_thickness_unit() {
        return this._t(findOrFail(this.hydrometryData, 'iceThicknessUnit') ?? 
          CONFIG.defaultThicknessUnit);
      },
      history_is_ready() {
        if (this.historyData === null || this.historyData.updted_at === undefined) {
          return false;
        }
        if (this.historyData.updated_at === null) {
          return false;
        }
        let currentTimestamp = Date.now();
        if (currentTimestamp - this.historyData.updated_at > HISTORY_UPDATES_INTERVAL) {
          return false;
        }
        return true;
      },
      temperature_history() {
        let temperatureHistory = findOrFail(this.historyData, 'outdoor.temperature.list');
        let labels = [];
        let temperatureDataset = [];
        Object.keys(temperatureHistory).forEach(key => {
          if (!isNaN(key)) {
            labels.push(moment.unix(key).format("DD.MM HH:mm"))
            temperatureDataset.push(parseFloat(temperatureHistory[key]));
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data:temperatureDataset,
              label: this._t('Temperature') + ', ' + this._t('℃'),  
              borderColor: '#eab308',               
              backgroundColor: 'rgba(234, 179, 8, 0.12)',
              fill: true,                          
              borderWidth: 2,                      
              tension: 0.35,                       
              pointRadius: 0,                      
              pointHoverRadius: 5,                 
              pointHoverBackgroundColor: '#ffffff',
              segment: {
                borderColor: (ctx) => {
                  
                  const y0 = ctx.p0.parsed.y;
                  const y1 = ctx.p1.parsed.y;
                  return (y0 < 0 || y1 < 0) ? '#38bdf8' : '#eab308';
                },
                backgroundColor: (ctx) => {
                  const y0 = ctx.p0.parsed.y;
                  const y1 = ctx.p1.parsed.y;
                  return (y0 < 0 || y1 < 0) ? 'rgba(56, 189, 248, 0.18)' : 'rgba(234, 179, 8, 0.14)';
                }
              }
            }
          ]
        };
      },
      humidity_history() {
        let humidityHistory = findOrFail(this.historyData, 'outdoor.humidity.list');
        let labels = [];
        let humidityDataset = [];
        Object.keys(humidityHistory).forEach(key => {
          if (!isNaN(key)) {
            labels.push(moment.unix(key).format("DD.MM HH:mm"));
            humidityDataset.push(parseFloat(humidityHistory[key]));
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data:humidityDataset,
              label: this._t('Humidity')  + ', ' + this._t('%'), 
              borderColor: '#2dd4bf',               
              backgroundColor: 'rgba(45, 212, 191, 0.14)',
              fill: true,                          
              borderWidth: 2,                      
              tension: 0.35,                       
              pointRadius: 0,                      
              pointHoverRadius: 5,                 
              pointHoverBackgroundColor: '#ffffff'
            }
          ]
        };
      },
      pressure_history() {
        let pressureHistory = findOrFail(this.historyData, 'pressure.absolute.list');
        let labels = [];
        let pressureDataset = [];
        Object.keys(pressureHistory).forEach(key => {
          if (!isNaN(key)) {
            labels.push(moment.unix(key).format("DD.MM HH:mm"));
            pressureDataset.push(parseFloat(pressureHistory[key]));
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data:pressureDataset,
              label: this._t('Pressure') + ', ' + this._t('mmHg'), 
              borderColor: '#34d399',               
              backgroundColor: 'rgba(52, 211, 153, 0.14)',
              fill: true,                          
              borderWidth: 2,                      
              tension: 0.35,                       
              pointRadius: 0,                      
              pointHoverRadius: 5,                 
              pointHoverBackgroundColor: '#ffffff'
            }
          ]
        };
      },
      wind_history() {
        let windHistory = findOrFail(this.historyData, 'wind.wind_speed.list');
        let windGustsHistory = findOrFail(this.historyData, 'wind.wind_gust.list');
        let windDirectionsHistory = findOrFail(this.historyData, 'wind.wind_direction.list');
        let labels = [];
        let windDataset = [];
        let windGustsDataset = [];
        let windDirectionsDataset = [];
        let windRumbsDataset = [];
        let windDirectionUnit = findOrFail(this.historyData, 'wind.wind_direction.unit');
        let windDirectionLabel = this._t('Direction');
        Object.keys(windHistory).forEach(key => {
          if (!isNaN(key)) {
            labels.push(moment.unix(key).format("DD.MM HH:mm"));
            windDataset.push(parseFloat(windHistory[key]));
            windGustsDataset.push(parseFloat(windGustsHistory[key]));
            windDirectionsDataset.push(parseFloat(windDirectionsHistory[key]));
            windRumbsDataset.push(this.dirToRumb(windDirectionsHistory[key]));
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data: windDataset,
              directions: windDirectionsDataset,
              directionUnit: windDirectionUnit,
              directionLabel: windDirectionLabel,
              rumbs: windRumbsDataset,
              label: this._t('Wind') + ', ' + this._t('m/s'), 
              borderColor: '#60a5fa',       
              backgroundColor: 'rgba(96, 165, 250, 0.16)',
              fill: true,                   
              borderWidth: 2,
              tension: 0.25,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: '#ffffff',
              order: 2
            },
            {
              data:windGustsDataset,
              label: this._t('Gusts up to') + ', ' + this._t('m/s'), 
              borderColor: '#f43f5e',       
              backgroundColor: 'transparent',
              fill: false,                  
              borderWidth: 1.5,             
              borderDash: Array.of(4, 3),   
              tension: 0.2,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: '#f43f5e',
              order: 1  
            }
          ]
        };
      },
      rainfall_history() {
        let rainfallHistory = findOrFail(this.historyData, 'rainfall.event.list');
        let labels = [];
        let rainfallDataset = [];
        Object.keys(rainfallHistory).forEach(key => {
          if (!isNaN(key)) {
            labels.push(moment.unix(key).format("DD.MM HH:mm"));
            rainfallDataset.push(parseFloat(rainfallHistory[key]));
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data:rainfallDataset,
              label: this._t('Rain') + ', ' + this._t('mm'),  
              borderColor: '#38bdf8',                 //
              backgroundColor: 'rgba(56, 189, 248, 0.20)', 
              fill: true,
              stepped: true,                          
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: '#ffffff'
            }
          ]
        };
      },
      solar_history() {
        let solarHistory = findOrFail(this.historyData, 'solar_and_uvi.solar.list');
        let labels = [];
        let solarDataset = [];
        Object.keys(solarHistory).forEach(key => {
          if (!isNaN(key)) {
            if (moment.unix(key).hour() === 15) {
              labels.push(moment.unix(key).format("DD.MM"));
              solarDataset.push(parseFloat(solarHistory[key]));
            }
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data:solarDataset,
              label: this._t('Illuminance') + ', ' + this._t('lx'), 
              borderColor: '#fb923c',
              backgroundColor: 'rgba(251, 146, 60, 0.16)',
              fill: true,
              borderWidth: 2,
              tension: 0.2,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: '#ffffff'
            }
          ]
        }
      },
      water_temperature_history() {
        if (!this.hydrometry_is_ready) {
          return null;
        }
        let hydrometryHistory = findOrFail(this.hydrometryData, 'history');
        let waterTemperatureDataset = [];
        let labels = [];
        Object.keys(hydrometryHistory).forEach(key => {
        if (!isNaN(key)) {
          let dateTime = findOrFail(hydrometryHistory, key + '.updated_at');
          let value = findOrFail(hydrometryHistory, key + '.temp_local');
          labels.push(moment(dateTime).format("DD.MM HH:mm"));
          waterTemperatureDataset.push(parseFloat(value));
        }
      });
        return {
          'labels':labels,
          'datasets': [
            {
              data: waterTemperatureDataset,
              label: this._t('Water temperature') + ', ' + this._t('℃'),  
              borderColor: '#06b6d4',               
              backgroundColor: 'rgba(6, 182, 212, 0.15)',
              fill: true,                          
              borderWidth: 2,                      
              tension: 0.35,                       
              pointRadius: 0,                      
              pointHoverRadius: 5,                 
              pointHoverBackgroundColor: '#ffffff',
              spanGaps: true
            }
          ]
        };
      },
      water_level_history() {
        if (!this.hydrometry_is_ready) {
          return null;
        }
        let hydrometryHistory = findOrFail(this.hydrometryData, 'history');
        let labels = [];
        let kimLevelDataset = [];
        let localLevelDataset = [];
        Object.keys(hydrometryHistory).forEach(key => {
          if (!isNaN(key)) {
            let dateTime = findOrFail(hydrometryHistory, key + '.created_at');
            let valueIv = findOrFail(hydrometryHistory, key + '.level_headwater_iv');
            let valueLocal = findOrFail(hydrometryHistory, key + '.level_local');
            labels.push(moment(dateTime).format("DD.MM HH:mm"));
            kimLevelDataset.push(valueIv);
            localLevelDataset.push(valueLocal);
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data: kimLevelDataset,
              label: this._t('Reservoir upper pool level') + ', ' + this._t('cm'),  
              borderColor: '#a78bfa',
              backgroundColor: 'transparent',
              fill: false,
              borderWidth: 2,
              borderDash: [6, 4],
              tension: 0.3,
              pointRadius: 0,
              pointHoverRadius: 5,
              spanGaps: 1000 * 60 * 60 * 72 
            },
            {
              data: localLevelDataset,
              label: this._t('Measured level') + ', ' + this._t('cm'),  
              borderColor: '#38bdf8',               // Яркий небесно-голубой
              backgroundColor: 'rgba(56, 189, 248, 0.14)',
              fill: true,                           // Заливка только у основного графика
              borderWidth: 2.5,
              tension: 0.3,
              pointRadius: 0,
              pointHoverRadius: 5,
              spanGaps: true
            }
          ]
        };
      },
      ice_thickness_history() {
        if (!this.hydrometry_is_ready) {
          return null;
        }
        let hydrometryHistory = findOrFail(this.hydrometryData, 'history');
        let labels = [];
        let localThicknessDataset = [];
        let externalThicknessDataset = [];
        Object.keys(hydrometryHistory).forEach(key => {
          if (!isNaN(key)) {
            let dateTime = findOrFail(hydrometryHistory, key + '.created_at');
            let valueLocal = findOrFail(hydrometryHistory, key + '.ice_thickness_local');
            let valueExternal = findOrFail(hydrometryHistory, key + '.ice_thickness_ext');
            labels.push(moment(dateTime).format("DD.MM HH:mm"));
            localThicknessDataset.push(valueLocal);
            externalThicknessDataset.push(valueExternal);
          }
        });
        return {
          'labels':labels,
          'datasets': [
            {
              data: localThicknessDataset,
              label: this._t('Measured ice thickness') + ', ' + this._t('cm'),  
              borderColor: '#a78bfa',
              backgroundColor: 'transparent',
              fill: false,
              borderWidth: 2.5,
              tension: 0.3,
              pointRadius: 0,
              pointHoverRadius: 5,
              spanGaps: true 
            },
            {
              data: externalThicknessDataset,
              label: this._t('Third party') + ', ' + this._t('cm'),  
              borderColor: '#38bdf8',               // Яркий небесно-голубой
              backgroundColor: 'rgba(56, 189, 248, 0.14)',
              fill: true,                           // Заливка только у основного графика
              borderWidth: 2,
              borderDash: [6, 4],
              tension: 0.3,
              pointRadius: 0,
              pointHoverRadius: 5,
              spanGaps: true
            }
          ]
        };
      },
      drawerStyle() {
        if(this.drawer) {
          return this.$vuetify.display.mobile ? 
            'width:100%;transform:translateX(-100%)' : 
            'width:360px;transform:translateX(-360px)';
        } else {
          return this.$vuetify.display.mobile ? 
            'width:100%;transform:translateX(0%)' : 
            'width:360px;transform:translateX(-1px)';
        }
      },
      onLine() {
        return this.deviceIsOnline;
      },
      serverUnavailable() {
        return this.deviceIsOnline && (this.networkError?.name === 'AxiosError');
      }
    },
    watch: {
      "showMeteo"() {
        if(this.drawer) {
          this.drawer = false;
        }
      },
      "settings.themeLight"() {
        if(this.drawer) {
          this.drawer = false;
        }
      },
      "settings.language"() {
        if(this.drawer) {
          this.drawer = false;
        }
      }
    }
  }
</script>

<style scoped>

</style>
