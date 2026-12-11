/**
 * ============================================================================
 * AI BASED CALENDAR — MAIN APPLICATION LOGIC (script.js)
 * ============================================================================
 * Pure Vanilla JavaScript (ES6+) — No frameworks or build-time magic required.
 *
 * Modules inside this file:
 *   1. CalendarUtils     — Pure date, leap-year, and monthly grid calculations
 *   2. PanchangEngine    — Nagpur (21.1458°N, 79.0882°E, IST) astronomical
 *                          Panchang calculator (Jean Meeus Solar/Lunar +
 *                          Lahiri Ayanamsa) wrapped in a swappable adapter
 *   3. StorageManager    — Safe Browser Local Storage persistence
 *   4. ReminderUtils     — Reminder window calculation & deduplication
 *   5. AssistantService  — Gemini API proxy client + honest Offline Demo Mode
 *   6. UI Controllers    — SPA navigation, Calendar, Panchang, Festivals,
 *                          History, Events, Notifications, and AI Drawer
 * ============================================================================
 */

(function (global) {
  'use strict';

  /* ==========================================================================
   * 1. CALENDAR & DATE UTILITIES (Pure Functions)
   * ========================================================================== */
  const CalendarUtils = {
    isLeapYear: function (year) {
      return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    },

    getDaysInMonth: function (year, monthIndex) {
      return new Date(year, monthIndex + 1, 0).getDate();
    },

    formatDateISO: function (year, monthIndex, day) {
      return (
        String(year).padStart(4, '0') +
        '-' +
        String(monthIndex + 1).padStart(2, '0') +
        '-' +
        String(day).padStart(2, '0')
      );
    },

    dateToISO: function (dateObj) {
      return CalendarUtils.formatDateISO(
        dateObj.getFullYear(),
        dateObj.getMonth(),
        dateObj.getDate()
      );
    },

    parseISODate: function (isoStr) {
      if (typeof isoStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
        return null;
      }
      const parts = isoStr.split('-').map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      if (
        d.getFullYear() !== parts[0] ||
        d.getMonth() !== parts[1] - 1 ||
        d.getDate() !== parts[2]
      ) {
        return null;
      }
      return d;
    },

    addDaysISO: function (isoStr, deltaDays) {
      const d = CalendarUtils.parseISODate(isoStr);
      if (!d) return isoStr;
      d.setDate(d.getDate() + deltaDays);
      return CalendarUtils.dateToISO(d);
    },

    /**
     * Generates a complete 7-column monthly grid (35 or 42 cells) including
     * leading previous-month days and trailing next-month days.
     */
    buildMonthGrid: function (year, monthIndex) {
      const firstWeekday = new Date(year, monthIndex, 1).getDay(); // 0 = Sun
      const daysInCurrent = CalendarUtils.getDaysInMonth(year, monthIndex);
      const prevYear = monthIndex === 0 ? year - 1 : year;
      const prevMonth = monthIndex === 0 ? 11 : monthIndex - 1;
      const daysInPrev = CalendarUtils.getDaysInMonth(prevYear, prevMonth);

      const nextYear = monthIndex === 11 ? year + 1 : year;
      const nextMonth = monthIndex === 11 ? 0 : monthIndex + 1;

      const cells = [];

      // Leading days from previous month
      for (let i = firstWeekday - 1; i >= 0; i--) {
        const dayNum = daysInPrev - i;
        cells.push({
          year: prevYear,
          monthIndex: prevMonth,
          day: dayNum,
          iso: CalendarUtils.formatDateISO(prevYear, prevMonth, dayNum),
          isCurrentMonth: false
        });
      }

      // Current month days
      for (let day = 1; day <= daysInCurrent; day++) {
        cells.push({
          year: year,
          monthIndex: monthIndex,
          day: day,
          iso: CalendarUtils.formatDateISO(year, monthIndex, day),
          isCurrentMonth: true
        });
      }

      // Trailing days from next month to fill full weeks
      const totalCells = cells.length <= 35 ? 35 : 42;
      let nextDay = 1;
      while (cells.length < totalCells) {
        cells.push({
          year: nextYear,
          monthIndex: nextMonth,
          day: nextDay,
          iso: CalendarUtils.formatDateISO(nextYear, nextMonth, nextDay),
          isCurrentMonth: false
        });
        nextDay++;
      }

      return cells;
    }
  };

  /* ==========================================================================
   * 2. NAGPUR ASTRONOMICAL PANCHANG ENGINE (Jean Meeus + Lahiri Ayanamsa)
   * ==========================================================================
   * Adapter design: All Panchang math is isolated inside `PanchangEngine` so it
   * can be verified with unit tests or swapped with another ephemeris library.
   *
   * Reference Location:
   *   City: Nagpur, Maharashtra, India
   *   Latitude:  21.1458° N
   *   Longitude: 79.0882° E
   *   Timezone:  Asia/Kolkata (UTC +05:30)
   * ========================================================================== */
  const PanchangEngine = (function () {
    const NAGPUR = {
      city: 'Nagpur',
      state: 'Maharashtra',
      country: 'India',
      latitude: 21.1458,
      longitude: 79.0882,
      tzOffsetHours: 5.5,
      timezone: 'Asia/Kolkata'
    };

    const DEG2RAD = Math.PI / 180;
    const RAD2DEG = 180 / Math.PI;
    let enabled = true;

    function norm360(deg) {
      return ((deg % 360) + 360) % 360;
    }

    /**
     * Computes Julian Day from Gregorian date and Universal Time hours.
     */
    function toJulianDay(year, month, day, utHours) {
      let y = year;
      let m = month;
      if (m <= 2) {
        y -= 1;
        m += 12;
      }
      const A = Math.floor(y / 100);
      const B = 2 - A + Math.floor(A / 4);
      return (
        Math.floor(365.25 * (y + 4716)) +
        Math.floor(30.6001 * (m + 1)) +
        day +
        utHours / 24 +
        B -
        1524.5
      );
    }

    /**
     * Lahiri (Chitrapaksha) Ayanamsa in degrees for a given Julian Day.
     */
    function getLahiriAyanamsa(jd) {
      const T = (jd - 2451545.0) / 36525.0;
      return 23.8530556 + 1.3960417 * T + 0.000308 * T * T;
    }

    /**
     * Apparent Tropical Solar Longitude (degrees) — Jean Meeus Ch. 25.
     */
    function getSolarPosition(jd) {
      const T = (jd - 2451545.0) / 36525.0;
      const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
      const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
      const Mrad = M * DEG2RAD;
      const C =
        (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
        (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
        0.000289 * Math.sin(3 * Mrad);
      const trueLon = norm360(L0 + C);
      const omega = (125.04 - 1934.136 * T) * DEG2RAD;
      const apparentLon = norm360(trueLon - 0.00569 - 0.00478 * Math.sin(omega));

      const eps0 = 23.439291 - 0.0130042 * T;
      const eps = (eps0 + 0.00256 * Math.cos(omega)) * DEG2RAD;
      const lamRad = apparentLon * DEG2RAD;

      const sinDec = Math.sin(eps) * Math.sin(lamRad);
      const dec = Math.asin(sinDec);
      const ra = Math.atan2(Math.cos(eps) * Math.sin(lamRad), Math.cos(lamRad));

      return {
        longitude: apparentLon,
        ra: norm360(ra * RAD2DEG),
        dec: dec * RAD2DEG
      };
    }

    /**
     * Tropical Lunar Longitude & Declination (degrees) — Jean Meeus Ch. 47
     * using the primary ELP-2000 periodic series.
     */
    function getLunarPosition(jd) {
      const T = (jd - 2451545.0) / 36525.0;
      const T2 = T * T;
      const T3 = T2 * T;
      const T4 = T3 * T;

      const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
      const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
      const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
      const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
      const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

      const E = 1 - 0.002516 * T - 0.0000074 * T2;
      const E2 = E * E;

      // Primary longitude perturbation terms [D, M, Mp, F, coeff * 1e-6 deg]
      const lonTerms = [
        [0, 0, 1, 0, 6288774],
        [2, 0, -1, 0, 1274027],
        [2, 0, 0, 0, 658314],
        [0, 0, 2, 0, 213618],
        [0, 1, 0, 0, -185116],
        [0, 0, 0, 2, -114332],
        [2, 0, -2, 0, 58793],
        [2, -1, -1, 0, 57066],
        [2, 0, 1, 0, 53322],
        [2, -1, 0, 0, 45758],
        [0, 1, -1, 0, -40923],
        [1, 0, 0, 0, -34720],
        [0, 1, 1, 0, -30383],
        [2, 0, 0, -2, 15327],
        [0, 0, 1, 2, -12528],
        [0, 0, 1, -2, 10980],
        [4, 0, -1, 0, 10675],
        [0, 0, 3, 0, 10034],
        [4, 0, -2, 0, 8548],
        [2, 1, -1, 0, -7888],
        [2, 1, 0, 0, -6766],
        [1, 0, -1, 0, -5163],
        [1, 1, 0, 0, 4987],
        [2, -1, 1, 0, 4036],
        [2, 0, 2, 0, 3994]
      ];

      let sumL = 0;
      for (let i = 0; i < lonTerms.length; i++) {
        const t = lonTerms[i];
        const arg = (t[0] * D + t[1] * M + t[2] * Mp + t[3] * F) * DEG2RAD;
        let factor = 1;
        if (Math.abs(t[1]) === 1) factor = E;
        else if (Math.abs(t[1]) === 2) factor = E2;
        sumL += t[4] * factor * Math.sin(arg);
      }

      // Primary latitude perturbation terms for accurate Moonrise/Moonset
      const latTerms = [
        [0, 0, 0, 1, 5128122],
        [0, 0, 1, 1, 280602],
        [0, 0, 1, -1, 277693],
        [2, 0, 0, -1, 173237],
        [2, 0, -1, 1, 55413],
        [2, 0, -1, -1, 46271],
        [2, 0, 0, 1, 32573],
        [0, 0, 2, 1, 17198],
        [2, 0, 1, -1, 9266],
        [0, 0, 2, -1, 8822]
      ];

      let sumB = 0;
      for (let i = 0; i < latTerms.length; i++) {
        const t = latTerms[i];
        const arg = (t[0] * D + t[1] * M + t[2] * Mp + t[3] * F) * DEG2RAD;
        sumB += t[4] * Math.sin(arg);
      }

      const lon = norm360(Lp + sumL / 1000000);
      const lat = sumB / 1000000;

      // Convert ecliptic (lon, lat) to equatorial (RA, Dec)
      const eps = (23.439291 - 0.0130042 * T) * DEG2RAD;
      const lonRad = lon * DEG2RAD;
      const latRad = lat * DEG2RAD;

      const ra = Math.atan2(
        Math.sin(lonRad) * Math.cos(eps) - Math.tan(latRad) * Math.sin(eps),
        Math.cos(lonRad)
      );
      const dec = Math.asin(
        Math.sin(latRad) * Math.cos(eps) + Math.cos(latRad) * Math.sin(eps) * Math.sin(lonRad)
      );

      return {
        longitude: lon,
        latitude: lat,
        ra: norm360(ra * RAD2DEG),
        dec: dec * RAD2DEG
      };
    }

    /**
     * Greenwich Mean Sidereal Time (degrees) for a Julian Day.
     */
    function getGMST(jd) {
      const T = (jd - 2451545.0) / 36525.0;
      return norm360(
        280.46061837 +
          360.98564736629 * (jd - 2451545.0) +
          0.000387933 * T * T -
          (T * T * T) / 38710000
      );
    }

    /**
     * Computes altitude (degrees) of a celestial body at given JD & Nagpur coords.
     */
    function getBodyAltitude(jd, raDeg, decDeg) {
      const lst = norm360(getGMST(jd) + NAGPUR.longitude);
      const H = norm360(lst - raDeg) * DEG2RAD;
      const latRad = NAGPUR.latitude * DEG2RAD;
      const decRad = decDeg * DEG2RAD;
      const sinAlt =
        Math.sin(latRad) * Math.sin(decRad) +
        Math.cos(latRad) * Math.cos(decRad) * Math.cos(H);
      return Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD2DEG;
    }

    /**
     * Scans a 24-hour IST day for sunrise/sunset or moonrise/moonset crossings
     * and refines crossing times to ~15 seconds via bisection.
     */
    function findRiseSetIST(year, month, day, getPosFn, horizonDeg) {
      const jdMidnightIST = toJulianDay(year, month, day, -NAGPUR.tzOffsetHours);
      const stepHours = 0.5;
      let riseHour = null;
      let setHour = null;

      function altAtHour(istHour) {
        const jd = jdMidnightIST + istHour / 24;
        const pos = getPosFn(jd);
        return getBodyAltitude(jd, pos.ra, pos.dec) - horizonDeg;
      }

      let prevVal = altAtHour(0);
      for (let h = stepHours; h <= 24.0001; h += stepHours) {
        const currVal = altAtHour(h);
        if (prevVal <= 0 && currVal > 0 && riseHour === null) {
          let lo = h - stepHours;
          let hi = h;
          for (let k = 0; k < 12; k++) {
            const mid = (lo + hi) / 2;
            if (altAtHour(mid) > 0) hi = mid;
            else lo = mid;
          }
          riseHour = (lo + hi) / 2;
        } else if (prevVal >= 0 && currVal < 0 && setHour === null) {
          let lo = h - stepHours;
          let hi = h;
          for (let k = 0; k < 12; k++) {
            const mid = (lo + hi) / 2;
            if (altAtHour(mid) < 0) hi = mid;
            else lo = mid;
          }
          setHour = (lo + hi) / 2;
        }
        prevVal = currVal;
      }

      return { riseHour: riseHour, setHour: setHour };
    }

    /**
     * Formats decimal IST hours (0–24, or >24 for next-day ending times) into
     * readable 12-hour clock format (e.g., "06:38 AM").
     */
    function formatHours12(hoursVal) {
      if (hoursVal === null || typeof hoursVal !== 'number' || isNaN(hoursVal)) {
        return null;
      }
      const wrapped = ((hoursVal % 24) + 24) % 24;
      let totalMins = Math.round(wrapped * 60);
      if (totalMins >= 1440) totalMins -= 1440;
      const hh24 = Math.floor(totalMins / 60);
      const mm = totalMins % 60;
      const suffix = hh24 >= 12 ? 'PM' : 'AM';
      const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
      return String(hh12).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ' ' + suffix;
    }

    function formatDuration(hoursSpan) {
      const totalMins = Math.max(0, Math.round(hoursSpan * 60));
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      return h + 'h ' + String(m).padStart(2, '0') + 'm';
    }

    /**
     * Finds the IST hour when an angular index (Tithi, Nakshatra, Yoga) changes
     * over the next 30 hours from Nagpur sunrise.
     */
    function findIndexEndHourIST(jdStart, startHourIST, indexFn, currentIndex) {
      let lo = 0;
      let hi = 0;
      let found = false;
      for (let dh = 1; dh <= 30; dh++) {
        if (indexFn(jdStart + dh / 24) !== currentIndex) {
          lo = dh - 1;
          hi = dh;
          found = true;
          break;
        }
      }
      if (!found) return null;
      for (let k = 0; k < 12; k++) {
        const mid = (lo + hi) / 2;
        if (indexFn(jdStart + mid / 24) === currentIndex) lo = mid;
        else hi = mid;
      }
      return startHourIST + (lo + hi) / 2;
    }

    function getTithiIndex(jd) {
      const sun = getSolarPosition(jd).longitude;
      const moon = getLunarPosition(jd).longitude;
      const diff = norm360(moon - sun);
      return Math.floor(diff / 12); // 0..29
    }

    function getNakshatraIndex(jd) {
      const moonSid = norm360(getLunarPosition(jd).longitude - getLahiriAyanamsa(jd));
      return Math.floor(moonSid / (360 / 27)); // 0..26
    }

    function getYogaIndex(jd) {
      const ayan = getLahiriAyanamsa(jd);
      const sunSid = norm360(getSolarPosition(jd).longitude - ayan);
      const moonSid = norm360(getLunarPosition(jd).longitude - ayan);
      return Math.floor(norm360(sunSid + moonSid) / (360 / 27)); // 0..26
    }

    function getKaranaCatalogIndex(jd) {
      const sun = getSolarPosition(jd).longitude;
      const moon = getLunarPosition(jd).longitude;
      const halfTithi = Math.floor(norm360(moon - sun) / 6); // 0..59
      if (halfTithi === 0) return 10; // Kimstughna
      if (halfTithi === 57) return 7; // Shakuni
      if (halfTithi === 58) return 8; // Chatushpada
      if (halfTithi === 59) return 9; // Naga
      return (halfTithi - 1) % 7; // Bava..Vishti
    }

    /**
     * Determines the Amanta Hindu Lunar Month (Maharashtra / Kalnirnay style)
     * by checking the Sun's sidereal Rashi at the most recent New Moon.
     */
    function getHinduMasaAndSamvat(jdSunrise, year, month) {
      const diffDeg = norm360(getLunarPosition(jdSunrise).longitude - getSolarPosition(jdSunrise).longitude);
      const approxDaysSinceNewMoon = (diffDeg / 360) * 29.530588;
      let jdNewMoon = jdSunrise - approxDaysSinceNewMoon;

      // Refine New Moon within ~1 hour
      for (let iter = 0; iter < 5; iter++) {
        let d = norm360(getLunarPosition(jdNewMoon).longitude - getSolarPosition(jdNewMoon).longitude);
        if (d > 180) d -= 360;
        jdNewMoon -= d / 12.1907;
      }

      const sunSidAtNewMoon = norm360(getSolarPosition(jdNewMoon).longitude - getLahiriAyanamsa(jdNewMoon));
      // Sun in Pisces (330°-360°) at New Moon starts Chaitra (index 0)
      const rashiIndex = Math.floor(sunSidAtNewMoon / 30); // 0=Mesha .. 11=Meena
      const masaIndex = (rashiIndex + 1) % 12; // Meena(11)->Chaitra(0), Vrishchika(7)->Margashirsha(8)
      const rituIndex = Math.floor(masaIndex / 2);

      // Vikram Samvat increments at Chaitra Shukla Pratipada (approx March/April)
      let vikramSamvat = year + 57;
      if (month <= 3 && masaIndex >= 9) {
        vikramSamvat = year + 56;
      }

      return {
        masaIndex: masaIndex,
        rituIndex: rituIndex,
        vikramSamvat: vikramSamvat,
        shakaSamvat: vikramSamvat - 135
      };
    }

    /**
     * Main calculation entry point for a given Gregorian date (YYYY-MM-DD).
     */
    function calculateForDate(isoDate) {
      if (!enabled) {
        throw new Error('Panchang calculation engine is currently disabled.');
      }

      const parsed = CalendarUtils.parseISODate(isoDate);
      if (!parsed) {
        throw new Error('Invalid date supplied to Nagpur Panchang engine.');
      }

      const year = parsed.getFullYear();
      const month = parsed.getMonth() + 1;
      const day = parsed.getDate();
      const weekday = parsed.getDay(); // 0=Sun..6=Sat

      // 1. Solar rise & set for Nagpur (apparent horizon -0.833°)
      const sunTimes = findRiseSetIST(year, month, day, getSolarPosition, -0.833);
      const sunriseHour = sunTimes.riseHour !== null ? sunTimes.riseHour : 6.5;
      const sunsetHour = sunTimes.setHour !== null ? sunTimes.setHour : 18.0;

      // 2. Lunar rise & set for Nagpur (topocentric parallax + refraction ≈ +0.125°)
      const moonTimes = findRiseSetIST(year, month, day, getLunarPosition, 0.125);

      // 3. Evaluate Panchang five limbs at Nagpur Sunrise IST
      const jdMidnightIST = toJulianDay(year, month, day, -NAGPUR.tzOffsetHours);
      const jdSunrise = jdMidnightIST + sunriseHour / 24;

      const tithiRaw = getTithiIndex(jdSunrise); // 0..29
      const isShukla = tithiRaw < 15;
      let tithiTermIndex = isShukla ? tithiRaw : tithiRaw - 15;
      if (tithiRaw === 29) tithiTermIndex = 15; // Amavasya

      const nakshatraIndex = getNakshatraIndex(jdSunrise);
      const moonSid = norm360(getLunarPosition(jdSunrise).longitude - getLahiriAyanamsa(jdSunrise));
      const nakPada = Math.floor((moonSid % (360 / 27)) / (360 / 108)) + 1;

      const yogaIndex = getYogaIndex(jdSunrise);
      const karanaIndex = getKaranaCatalogIndex(jdSunrise);

      const tithiEndHour = findIndexEndHourIST(jdSunrise, sunriseHour, getTithiIndex, tithiRaw);
      const nakshatraEndHour = findIndexEndHourIST(jdSunrise, sunriseHour, getNakshatraIndex, nakshatraIndex);
      const yogaEndHour = findIndexEndHourIST(jdSunrise, sunriseHour, getYogaIndex, yogaIndex);

      const calendarMeta = getHinduMasaAndSamvat(jdSunrise, year, month);

      // 4. Muhurat & Inauspicious Windows based on exact Nagpur sunrise/sunset
      const daySpan = sunsetHour - sunriseHour;
      const seg = daySpan / 8;

      const rahuSegMap = [7, 1, 6, 4, 5, 3, 2]; // 0-indexed segment of 8 (Sun=8th..Sat=3rd)
      const yamaSegMap = [4, 3, 2, 1, 0, 6, 5]; // Sun=5th..Sat=6th
      const gulikaSegMap = [6, 5, 4, 3, 2, 1, 0]; // Sun=7th..Sat=1st

      const rahuStart = sunriseHour + rahuSegMap[weekday] * seg;
      const yamaStart = sunriseHour + yamaSegMap[weekday] * seg;
      const gulikaStart = sunriseHour + gulikaSegMap[weekday] * seg;

      const solarNoon = (sunriseHour + sunsetHour) / 2;
      const abhijitHalf = daySpan / 30;
      const brahmaStart = sunriseHour - 1.6; // 96 mins before sunrise
      const brahmaEnd = sunriseHour - 0.8;   // 48 mins before sunrise

      return {
        date: isoDate,
        location: NAGPUR,
        weekday: weekday,
        isShukla: isShukla,
        tithiNumber: tithiRaw + 1,
        tithiTermIndex: tithiTermIndex,
        tithiEndTime: formatHours12(tithiEndHour),
        nakshatraIndex: nakshatraIndex,
        nakshatraPada: nakPada,
        nakshatraEndTime: formatHours12(nakshatraEndHour),
        yogaIndex: yogaIndex,
        yogaEndTime: formatHours12(yogaEndHour),
        karanaIndex: karanaIndex,
        masaIndex: calendarMeta.masaIndex,
        rituIndex: calendarMeta.rituIndex,
        vikramSamvat: calendarMeta.vikramSamvat,
        shakaSamvat: calendarMeta.shakaSamvat,
        sunriseHour: sunriseHour,
        sunsetHour: sunsetHour,
        sunrise: formatHours12(sunriseHour),
        sunset: formatHours12(sunsetHour),
        moonrise: formatHours12(moonTimes.riseHour),
        moonset: formatHours12(moonTimes.setHour),
        dayLength: formatDuration(daySpan),
        abhijitMuhurat: formatHours12(solarNoon - abhijitHalf) + ' – ' + formatHours12(solarNoon + abhijitHalf),
        brahmaMuhurat: formatHours12(brahmaStart) + ' – ' + formatHours12(brahmaEnd),
        rahuKaal: formatHours12(rahuStart) + ' – ' + formatHours12(rahuStart + seg),
        yamaganda: formatHours12(yamaStart) + ' – ' + formatHours12(yamaStart + seg),
        gulikaKaal: formatHours12(gulikaStart) + ' – ' + formatHours12(gulikaStart + seg)
      };
    }

    return {
      getLocation: function () {
        return NAGPUR;
      },
      isAvailable: function () {
        return enabled;
      },
      setAvailable: function (flag) {
        enabled = Boolean(flag);
      },
      calculateForDate: calculateForDate
    };
  })();

  /* ==========================================================================
   * 3. BROWSER LOCAL STORAGE MANAGER
   * ==========================================================================
   * IMPORTANT NOTE:
   * Local Storage persists personal events, language selection, and reminder
   * settings inside THIS browser only. It does NOT automatically sync across
   * different devices or browsers.
   * ========================================================================== */
  const StorageManager = (function () {
    const KEYS = {
      EVENTS: 'aical_events_v1',
      INIT: 'aical_initialized_v1',
      LANG: 'aical_language_v1',
      PREFS: 'aical_preferences_v1',
      SENT_NOTIFS: 'aical_sent_notifications_v1'
    };

    function getStore() {
      try {
        if (typeof localStorage !== 'undefined') return localStorage;
      } catch (_err) {
        return null;
      }
      return null;
    }

    function safeGetJSON(key, fallback) {
      const store = getStore();
      if (!store) return fallback;
      try {
        const raw = store.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed !== null && typeof parsed !== 'undefined' ? parsed : fallback;
      } catch (_err) {
        // Safely recover from corrupted JSON without crashing the application
        return fallback;
      }
    }

    function safeSetJSON(key, value) {
      const store = getStore();
      if (!store) return false;
      try {
        store.setItem(key, JSON.stringify(value));
        return true;
      } catch (_err) {
        return false;
      }
    }

    function loadEvents(starterFactory, todayObj) {
      const store = getStore();
      const hasInitialized = store ? store.getItem(KEYS.INIT) === 'true' : false;
      const saved = safeGetJSON(KEYS.EVENTS, null);

      if (Array.isArray(saved)) {
        return saved.filter(function (ev) {
          return ev && typeof ev.id === 'string' && typeof ev.title === 'string' && typeof ev.date === 'string';
        });
      }

      if (!hasInitialized && typeof starterFactory === 'function') {
        const seeded = starterFactory(todayObj || new Date());
        safeSetJSON(KEYS.EVENTS, seeded);
        if (store) store.setItem(KEYS.INIT, 'true');
        return seeded;
      }

      return [];
    }

    function saveEvents(eventsArray) {
      const store = getStore();
      if (store) store.setItem(KEYS.INIT, 'true');
      return safeSetJSON(KEYS.EVENTS, eventsArray);
    }

    function clearEvents() {
      const store = getStore();
      if (store) {
        store.removeItem(KEYS.EVENTS);
        store.setItem(KEYS.INIT, 'true'); // Preserve intentional clear across reloads
      }
      return safeSetJSON(KEYS.EVENTS, []);
    }

    function loadLanguage() {
      const store = getStore();
      if (!store) return 'en';
      const lang = store.getItem(KEYS.LANG);
      return lang === 'hi' || lang === 'mr' || lang === 'en' ? lang : 'en';
    }

    function saveLanguage(lang) {
      const store = getStore();
      if (store) store.setItem(KEYS.LANG, lang);
    }

    function loadPreferences() {
      const saved = safeGetJSON(KEYS.PREFS, null);
      return {
        eventAlerts: saved && typeof saved.eventAlerts === 'boolean' ? saved.eventAlerts : true,
        festivalAlerts: saved && typeof saved.festivalAlerts === 'boolean' ? saved.festivalAlerts : true
      };
    }

    function savePreferences(prefs) {
      return safeSetJSON(KEYS.PREFS, prefs);
    }

    function loadSentNotifications() {
      const saved = safeGetJSON(KEYS.SENT_NOTIFS, {});
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    }

    function markNotificationSent(dedupeKey) {
      const map = loadSentNotifications();
      map[dedupeKey] = Date.now();
      return safeSetJSON(KEYS.SENT_NOTIFS, map);
    }

    return {
      KEYS: KEYS,
      loadEvents: loadEvents,
      saveEvents: saveEvents,
      clearEvents: clearEvents,
      loadLanguage: loadLanguage,
      saveLanguage: saveLanguage,
      loadPreferences: loadPreferences,
      savePreferences: savePreferences,
      loadSentNotifications: loadSentNotifications,
      markNotificationSent: markNotificationSent
    };
  })();

  /* ==========================================================================
   * 4. REMINDER & VALIDATION UTILITIES (Pure Functions)
   * ========================================================================== */
  const ReminderUtils = {
    REMINDER_MINUTES: {
      '0m': 0,
      '10m': 10,
      '30m': 30,
      '1h': 60,
      '1d': 1440
    },

    validateEventInput: function (input) {
      const errors = {};
      const title = (input.title || '').trim();
      const date = (input.date || '').trim();
      const time = (input.time || '').trim();

      if (!title) {
        errors.title = 'errTitleRequired';
      }
      if (!CalendarUtils.parseISODate(date)) {
        errors.date = 'errDateRequired';
      }
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        errors.time = 'errTimeRequired';
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors: errors
      };
    },

    getEventTimestampMs: function (eventItem) {
      const d = CalendarUtils.parseISODate(eventItem.date);
      if (!d || !/^([01]\d|2[0-3]):[0-5]\d$/.test(eventItem.time || '')) {
        return null;
      }
      const timeParts = eventItem.time.split(':').map(Number);
      d.setHours(timeParts[0], timeParts[1], 0, 0);
      return d.getTime();
    },

    getDedupeKey: function (eventItem) {
      return [eventItem.id, eventItem.date, eventItem.time, eventItem.reminder || '30m'].join('|');
    },

    /**
     * Returns events whose reminder window is currently active and has not
     * already been delivered in `sentMap`.
     */
    findDueReminders: function (events, nowMs, sentMap) {
      const due = [];
      for (let i = 0; i < events.length; i++) {
        const ev = events[i];
        const eventMs = ReminderUtils.getEventTimestampMs(ev);
        if (eventMs === null) continue;
        const offsetMins = ReminderUtils.REMINDER_MINUTES[ev.reminder || '30m'];
        const leadMs = (typeof offsetMins === 'number' ? offsetMins : 30) * 60 * 1000;
        const triggerMs = eventMs - leadMs;
        const dedupeKey = ReminderUtils.getDedupeKey(ev);

        // Trigger if now is within [triggerMs, eventMs + 5 min grace] and not already sent
        if (nowMs >= triggerMs && nowMs <= eventMs + 5 * 60 * 1000 && !sentMap[dedupeKey]) {
          due.push({ event: ev, dedupeKey: dedupeKey });
        }
      }
      return due;
    },

    /**
     * Parses natural-language requests like "Add a meeting tomorrow at 3 PM"
     * into a structured event draft so the AI assistant can help create events.
     */
    parseNaturalEventRequest: function (text, baseIsoDate) {
      const lower = (text || '').toLowerCase();
      const isCreateIntent =
        /\b(add|create|schedule|remind|set|book|जोड़ें|जोड़ो|जोडा|नियोजित)\b/i.test(text);
      if (!isCreateIntent) return null;

      let targetDate = baseIsoDate;
      if (/\b(tomorrow|कल|उद्या)\b/i.test(text)) {
        targetDate = CalendarUtils.addDaysISO(baseIsoDate, 1);
      } else if (/\b(day after tomorrow|परसों|परवा)\b/i.test(text)) {
        targetDate = CalendarUtils.addDaysISO(baseIsoDate, 2);
      } else {
        const isoMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
        if (isoMatch && CalendarUtils.parseISODate(isoMatch[1])) {
          targetDate = isoMatch[1];
        }
      }

      // Extract time like "3 PM", "3:30 pm", "15:00", or Hindi/Marathi "3 बजे" / "3 वाजता"
      let timeStr = '15:00';
      const ampmMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
      const time24Match = lower.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
      const devTimeMatch = text.match(/(\d{1,2})\s*(बजे|वाजता)/);

      if (ampmMatch) {
        let h = Number(ampmMatch[1]);
        const m = Number(ampmMatch[2] || '0');
        const meridiem = ampmMatch[3];
        if (meridiem === 'pm' && h < 12) h += 12;
        if (meridiem === 'am' && h === 12) h = 0;
        timeStr = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
      } else if (time24Match) {
        timeStr = String(Number(time24Match[1])).padStart(2, '0') + ':' + time24Match[2];
      } else if (devTimeMatch) {
        let h = Number(devTimeMatch[1]);
        if (/(दोपहर|शाम|दुपारी|संध्याकाळी)/.test(text) && h < 12) h += 12;
        timeStr = String(h).padStart(2, '0') + ':00';
      }

      // Infer title cleanly
      let title = 'Scheduled Event';
      if (/\bmeeting|मीटिंग|बैठक\b/i.test(text)) title = 'Meeting';
      else if (/\bpuja|aarti|पूजा|आरती\b/i.test(text)) title = 'Puja & Prayer';
      else if (/\bstudy|exam|viva|अभ्यास|परीक्षा\b/i.test(text)) title = 'Study Session';
      else if (/\bdoctor|clinic|health|डॉक्टर\b/i.test(text)) title = 'Health Appointment';
      else if (/\bbirthday|जन्मदिन|वाढदिवस\b/i.test(text)) title = 'Birthday Celebration';

      let category = 'Personal';
      if (title === 'Meeting') category = 'Work';
      else if (title === 'Study Session') category = 'Education';
      else if (title === 'Puja & Prayer' || title === 'Birthday Celebration') category = 'Family';

      return {
        title: title,
        date: targetDate,
        time: timeStr,
        category: category,
        reminder: '30m',
        description: text.trim()
      };
    }
  };

  /* ==========================================================================
   * 5. BROWSER APPLICATION CONTROLLER (DOM & State)
   * ========================================================================== */
  function initApp() {
    const Data = global.CalendarData;
    if (!Data) {
      console.error('CalendarData failed to load from data.js');
      return;
    }

    // Always anchor to the real system clock date
    const now = new Date();
    const todayISO = CalendarUtils.dateToISO(now);

    const state = {
      todayISO: todayISO,
      selectedISO: todayISO,
      viewYear: now.getFullYear(),
      viewMonth: now.getMonth(),
      activeView: 'calendar',
      lang: StorageManager.loadLanguage(),
      historyCardLang: StorageManager.loadLanguage(),
      events: StorageManager.loadEvents(Data.createStarterEvents, now),
      prefs: StorageManager.loadPreferences(),
      festivalSearch: '',
      festivalYear: now.getFullYear(),
      festivalMonth: 'all',
      historySearch: '',
      historyCategory: 'all',
      eventsSearch: '',
      eventsCategory: 'all',
      confirmAction: null,
      aiLiveAvailable: null
    };

    /* ------------------------------------------------------------------------
     * Helper Functions
     * ------------------------------------------------------------------------ */
    function t(key) {
      const dict = Data.TRANSLATIONS[state.lang] || Data.TRANSLATIONS.en;
      return typeof dict[key] !== 'undefined' ? dict[key] : Data.TRANSLATIONS.en[key] || key;
    }

    function escapeHTML(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function formatDisplayDate(isoStr, langOverride) {
      const lang = langOverride || state.lang;
      const dict = Data.TRANSLATIONS[lang] || Data.TRANSLATIONS.en;
      const d = CalendarUtils.parseISODate(isoStr);
      if (!d) return isoStr;
      return (
        dict.daysFull[d.getDay()] +
        ', ' +
        d.getDate() +
        ' ' +
        dict.monthsFull[d.getMonth()] +
        ' ' +
        d.getFullYear()
      );
    }

    function formatShortDate(isoStr, langOverride) {
      const lang = langOverride || state.lang;
      const dict = Data.TRANSLATIONS[lang] || Data.TRANSLATIONS.en;
      const d = CalendarUtils.parseISODate(isoStr);
      if (!d) return isoStr;
      return d.getDate() + ' ' + dict.monthsShort[d.getMonth()] + ' ' + d.getFullYear();
    }

    function formatTime12(time24) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time24 || '')) return time24 || '';
      const parts = time24.split(':').map(Number);
      const suffix = parts[0] >= 12 ? 'PM' : 'AM';
      const h12 = parts[0] % 12 === 0 ? 12 : parts[0] % 12;
      return String(h12).padStart(2, '0') + ':' + String(parts[1]).padStart(2, '0') + ' ' + suffix;
    }

    function getCategoryLabel(cat) {
      const map = {
        Personal: 'catPersonal',
        Education: 'catEducation',
        Work: 'catWork',
        Family: 'catFamily',
        Important: 'catImportant'
      };
      return t(map[cat] || 'catPersonal');
    }

    function getReminderLabel(rem) {
      const map = {
        '0m': 'remAtTime',
        '10m': 'rem10m',
        '30m': 'rem30m',
        '1h': 'rem1h',
        '1d': 'rem1d'
      };
      return t(map[rem] || 'rem30m');
    }

    function getLocalizedPanchang(isoStr) {
      const raw = PanchangEngine.calculateForDate(isoStr);
      const terms = Data.PANCHANG_TERMS;
      const lang = state.lang;

      const pakshaName = raw.isShukla ? terms.paksha.shukla[lang] : terms.paksha.krishna[lang];
      const tithiBase = terms.tithi[raw.tithiTermIndex][lang];
      const tithiFull =
        raw.tithiTermIndex === 14 || raw.tithiTermIndex === 15
          ? tithiBase
          : pakshaName + ' ' + tithiBase;

      return {
        raw: raw,
        paksha: pakshaName,
        tithi: tithiFull,
        tithiEnd: raw.tithiEndTime,
        nakshatra: terms.nakshatra[raw.nakshatraIndex][lang],
        nakshatraPada: raw.nakshatraPada,
        nakshatraEnd: raw.nakshatraEndTime,
        yoga: terms.yoga[raw.yogaIndex][lang],
        yogaEnd: raw.yogaEndTime,
        karana: terms.karana[raw.karanaIndex][lang],
        masa: terms.masa[raw.masaIndex][lang],
        ritu: terms.ritu[raw.rituIndex][lang],
        vara: Data.TRANSLATIONS[lang].daysFull[raw.weekday],
        vikramSamvat: raw.vikramSamvat,
        shakaSamvat: raw.shakaSamvat,
        sunrise: raw.sunrise,
        sunset: raw.sunset,
        moonrise: raw.moonrise || t('noRiseSet'),
        moonset: raw.moonset || t('noRiseSet'),
        dayLength: raw.dayLength,
        abhijitMuhurat: raw.abhijitMuhurat,
        brahmaMuhurat: raw.brahmaMuhurat,
        rahuKaal: raw.rahuKaal,
        yamaganda: raw.yamaganda,
        gulikaKaal: raw.gulikaKaal
      };
    }

    function getFestivalByDate(isoStr) {
      return Data.FESTIVALS.find(function (f) {
        return f.date === isoStr;
      }) || null;
    }

    function getNextUpcomingFestivals(fromIso, limit) {
      return Data.FESTIVALS
        .filter(function (f) {
          return f.date >= fromIso;
        })
        .sort(function (a, b) {
          return a.date.localeCompare(b.date);
        })
        .slice(0, limit || 4);
    }

    function getStoryForDate(isoStr) {
      const mmdd = isoStr.slice(5);
      const exact = Data.HISTORICAL_STORIES.find(function (s) {
        return s.monthDay === mmdd;
      });
      if (exact) {
        return { story: exact, isExactDate: true };
      }
      const monthNum = Number(isoStr.slice(5, 7));
      const fallback = Data.MONTHLY_CHRONICLES.find(function (m) {
        return m.month === monthNum;
      }) || Data.MONTHLY_CHRONICLES[0];
      return {
        story: Object.assign({ id: 'monthly-' + monthNum, monthDay: mmdd }, fallback),
        isExactDate: false
      };
    }

    function getEventsForDate(isoStr) {
      return state.events
        .filter(function (ev) {
          return ev.date === isoStr;
        })
        .sort(function (a, b) {
          return (a.time || '').localeCompare(b.time || '');
        });
    }

    function getUpcomingEvents(fromIso) {
      return state.events
        .filter(function (ev) {
          return ev.date >= fromIso;
        })
        .sort(function (a, b) {
          return (a.date + ' ' + a.time).localeCompare(b.date + ' ' + b.time);
        });
    }

    function showToast(message) {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const item = document.createElement('div');
      item.className = 'toast-item';
      item.textContent = message;
      container.appendChild(item);
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 3400);
    }

    /**
     * Generates a resilient image + decorative SVG fallback markup so images
     * never display a broken frame even offline.
     */
    function buildResilientImageHTML(src, altText, fallbackTitle) {
      return (
        '<img class="card-media-img" src="' +
        escapeHTML(src) +
        '" alt="' +
        escapeHTML(altText) +
        '" referrerpolicy="no-referrer" loading="lazy" />' +
        '<div class="card-media-fallback" hidden>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="4"></circle>' +
        '<path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" stroke-linecap="round"></path>' +
        '</svg>' +
        '<span class="card-title-serif">' +
        escapeHTML(fallbackTitle || altText) +
        '</span>' +
        '</div>'
      );
    }

    function attachImageFallbacks(rootEl) {
      if (!rootEl) return;
      const imgs = rootEl.querySelectorAll('img.card-media-img');
      imgs.forEach(function (img) {
        img.addEventListener('error', function () {
          img.hidden = true;
          const fallback = img.nextElementSibling;
          if (fallback && fallback.classList.contains('card-media-fallback')) {
            fallback.hidden = false;
          }
        });
      });
    }

    /* ------------------------------------------------------------------------
     * Static Translation Sync
     * ------------------------------------------------------------------------ */
    function applyStaticTranslations() {
      document.documentElement.lang = state.lang;
      document.body.classList.toggle('lang-devanagari', state.lang === 'hi' || state.lang === 'mr');

      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        const key = el.getAttribute('data-i18n');
        el.textContent = t(key);
      });

      // Placeholders
      const festSearch = document.getElementById('festival-search-input');
      if (festSearch) festSearch.placeholder = t('searchFestivalsPlaceholder');
      const histSearch = document.getElementById('history-search-input');
      if (histSearch) histSearch.placeholder = t('searchHistoryPlaceholder');
      const evSearch = document.getElementById('events-search-input');
      if (evSearch) evSearch.placeholder = t('searchEventsPlaceholder');
      const aiInput = document.getElementById('ai-chat-input');
      if (aiInput) aiInput.placeholder = t('aiPlaceholder');
      const titleInput = document.getElementById('event-title-input');
      if (titleInput) titleInput.placeholder = t('placeholderTitle');
      const descInput = document.getElementById('event-desc-input');
      if (descInput) descInput.placeholder = t('placeholderDescription');

      // Active language button state
      document.querySelectorAll('.lang-btn').forEach(function (btn) {
        const active = btn.getAttribute('data-lang') === state.lang;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      // Populate calendar month dropdown in active language
      const monthSelect = document.getElementById('cal-month-select');
      if (monthSelect) {
        const months = Data.TRANSLATIONS[state.lang].monthsFull;
        monthSelect.innerHTML = months
          .map(function (name, idx) {
            return '<option value="' + idx + '">' + escapeHTML(name) + '</option>';
          })
          .join('');
        monthSelect.value = String(state.viewMonth);
      }

      // Populate year dropdown (2022–2032, plus active viewYear if navigated beyond)
      const yearSelect = document.getElementById('cal-year-select');
      if (yearSelect) {
        const minY = Math.min(2022, state.viewYear);
        const maxY = Math.max(2032, state.viewYear);
        let opts = '';
        for (let y = minY; y <= maxY; y++) {
          opts += '<option value="' + y + '">' + y + '</option>';
        }
        yearSelect.innerHTML = opts;
        yearSelect.value = String(state.viewYear);
      }

      renderAIPromptChips();
    }

    /* ------------------------------------------------------------------------
     * View Navigation (SPA without Page Reload)
     * ------------------------------------------------------------------------ */
    function switchView(viewName) {
      state.activeView = viewName;
      const views = ['calendar', 'festivals', 'panchang', 'history', 'events'];
      views.forEach(function (v) {
        const section = document.getElementById('view-' + v);
        if (section) {
          const isActive = v === viewName;
          section.hidden = !isActive;
          section.classList.toggle('is-active', isActive);
        }
      });

      // Sync desktop, mobile bottom, and mobile drawer active indicators
      document.querySelectorAll('[data-nav]').forEach(function (el) {
        if (el.classList.contains('brand-link')) return;
        const isActive = el.getAttribute('data-nav') === viewName;
        el.classList.toggle('is-active', isActive);
        if (isActive) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });

      // Close mobile menu drawer if open
      const mobileMenu = document.getElementById('mobile-menu-drawer');
      const mobileBtn = document.getElementById('mobile-menu-btn');
      if (mobileMenu) mobileMenu.hidden = true;
      if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');

      // Render active view details
      if (viewName === 'festivals') renderFestivalsView();
      if (viewName === 'panchang') renderDetailedPanchangView();
      if (viewName === 'history') renderHistoryView();
      if (viewName === 'events') renderEventsView();

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ------------------------------------------------------------------------
     * Render Hero Header & Selected Date Synchronization
     * ------------------------------------------------------------------------ */
    function renderHeroHeader() {
      const heading = document.getElementById('hero-date-heading');
      const greeting = document.getElementById('hero-greeting');
      const hinduMonthEl = document.getElementById('hero-hindu-month');

      if (heading) {
        heading.textContent = formatDisplayDate(state.selectedISO);
      }
      if (greeting) {
        greeting.textContent =
          state.selectedISO === state.todayISO ? t('culturalGreeting') : t('selectedDateGreeting');
      }

      if (hinduMonthEl) {
        try {
          const p = getLocalizedPanchang(state.selectedISO);
          hinduMonthEl.textContent =
            p.masa + ' · ' + t('samvat') + ' ' + p.vikramSamvat;
        } catch (_err) {
          hinduMonthEl.textContent = t('nagpurPanchangTitle');
        }
      }
    }

    /* ------------------------------------------------------------------------
     * Render Monthly Calendar Grid
     * ------------------------------------------------------------------------ */
    function renderCalendar() {
      const monthTitle = document.getElementById('cal-month-title');
      const masaSubtitle = document.getElementById('cal-masa-subtitle');
      const monthSelect = document.getElementById('cal-month-select');
      const yearSelect = document.getElementById('cal-year-select');
      const weekdaysEl = document.getElementById('calendar-weekdays');
      const gridEl = document.getElementById('calendar-grid');
      const summaryEl = document.getElementById('selected-date-summary');

      const dict = Data.TRANSLATIONS[state.lang];
      if (monthTitle) {
        monthTitle.textContent = dict.monthsFull[state.viewMonth] + ' ' + state.viewYear;
      }
      if (monthSelect) monthSelect.value = String(state.viewMonth);
      if (yearSelect) {
        // Ensure year exists in select options even if navigated far
        if (!yearSelect.querySelector('option[value="' + state.viewYear + '"]')) {
          const opt = document.createElement('option');
          opt.value = String(state.viewYear);
          opt.textContent = String(state.viewYear);
          yearSelect.appendChild(opt);
        }
        yearSelect.value = String(state.viewYear);
      }

      // Compute Hindu lunar months spanning the visible Gregorian month
      if (masaSubtitle) {
        try {
          const firstIso = CalendarUtils.formatDateISO(state.viewYear, state.viewMonth, 1);
          const lastDay = CalendarUtils.getDaysInMonth(state.viewYear, state.viewMonth);
          const lastIso = CalendarUtils.formatDateISO(state.viewYear, state.viewMonth, lastDay);
          const m1 = getLocalizedPanchang(firstIso).masa;
          const m2 = getLocalizedPanchang(lastIso).masa;
          masaSubtitle.textContent = m1 === m2 ? m1 : m1 + ' / ' + m2;
        } catch (_err) {
          masaSubtitle.textContent = '';
        }
      }

      // Weekday headers (Sunday to Saturday)
      if (weekdaysEl) {
        const hiShort = Data.TRANSLATIONS.hi.daysShort;
        weekdaysEl.innerHTML = dict.daysShort
          .map(function (dayLabel, idx) {
            const inner =
              state.lang === 'en'
                ? '<span>' + escapeHTML(dayLabel) + '</span><span class="weekday-secondary font-devanagari">· ' + escapeHTML(hiShort[idx]) + '</span>'
                : '<span>' + escapeHTML(dayLabel) + '</span>';
            return (
              '<div class="weekday-cell' +
              (idx === 0 ? ' is-sunday' : '') +
              '">' +
              inner +
              '</div>'
            );
          })
          .join('');
      }

      // Build day cells
      if (gridEl) {
        const cells = CalendarUtils.buildMonthGrid(state.viewYear, state.viewMonth);
        const frag = document.createDocumentFragment();

        cells.forEach(function (cell) {
          const isToday = cell.iso === state.todayISO;
          const isSelected = cell.iso === state.selectedISO;
          const isSunday = new Date(cell.year, cell.monthIndex, cell.day).getDay() === 0;
          const fest = getFestivalByDate(cell.iso);
          const dayEvents = getEventsForDate(cell.iso);

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cal-day-cell';
          if (!cell.isCurrentMonth) btn.classList.add('is-other-month');
          if (isSunday) btn.classList.add('is-sunday');
          if (isToday) btn.classList.add('is-today');
          if (isSelected) btn.classList.add('is-selected');
          btn.setAttribute('data-date', cell.iso);
          btn.setAttribute('aria-pressed', String(isSelected));

          let ariaText = formatDisplayDate(cell.iso);
          if (isToday) ariaText += ', ' + t('today');
          if (fest) ariaText += ', ' + fest[state.lang].name;
          if (dayEvents.length > 0) ariaText += ', ' + dayEvents.length + ' ' + t('personalEventsTitle');
          btn.setAttribute('aria-label', ariaText);

          let html = '<div class="cal-day-top"><span class="cal-day-num">' + cell.day + '</span>';
          if (isToday) {
            html += '<span class="cal-today-tag">' + escapeHTML(t('today')) + '</span>';
          }
          html += '</div><div class="cal-day-bottom">';
          if (fest) {
            html += '<span class="cal-fest-label">' + escapeHTML(fest[state.lang].name) + '</span>';
          }
          html += '<div class="cal-indicators">';
          if (fest) html += '<span class="cal-dot cal-dot-festival" title="' + escapeHTML(fest[state.lang].name) + '"></span>';
          if (dayEvents.length > 0) {
            html += '<span class="cal-dot cal-dot-event" title="' + dayEvents.length + '"></span>';
          }
          html += '</div></div>';
          btn.innerHTML = html;

          btn.addEventListener('click', function () {
            selectDate(cell.iso);
          });

          frag.appendChild(btn);
        });

        gridEl.innerHTML = '';
        gridEl.appendChild(frag);
      }

      if (summaryEl) {
        try {
          const p = getLocalizedPanchang(state.selectedISO);
          summaryEl.textContent =
            t('selectedPrefix') + ': ' + formatShortDate(state.selectedISO) + ' · ' + p.tithi;
        } catch (_err) {
          summaryEl.textContent = t('selectedPrefix') + ': ' + formatShortDate(state.selectedISO);
        }
      }
    }

    /* ------------------------------------------------------------------------
     * Render Sidebar Nagpur Panchang Card
     * ------------------------------------------------------------------------ */
    function renderSidebarPanchang() {
      const dateEl = document.getElementById('sidebar-panchang-date');
      const contentEl = document.getElementById('sidebar-panchang-content');
      if (dateEl) dateEl.textContent = formatShortDate(state.selectedISO) + ' · Nagpur IST';
      if (!contentEl) return;

      contentEl.innerHTML = '<div class="panchang-loading-box">' + escapeHTML(t('panchangLoading')) + '</div>';

      try {
        const p = getLocalizedPanchang(state.selectedISO);
        contentEl.innerHTML =
          '<dl class="panchang-list">' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('tithi')) + '</dt><dd>' + escapeHTML(p.tithi) +
          (p.tithiEnd ? '<span class="panchang-subval tabular-nums">' + escapeHTML(t('untilLabel')) + ' ' + escapeHTML(p.tithiEnd) + '</span>' : '') +
          '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('nakshatra')) + '</dt><dd>' + escapeHTML(p.nakshatra) +
          (p.nakshatraEnd ? '<span class="panchang-subval tabular-nums">' + escapeHTML(t('untilLabel')) + ' ' + escapeHTML(p.nakshatraEnd) + '</span>' : '') +
          '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('yoga')) + '</dt><dd>' + escapeHTML(p.yoga) + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('karana')) + '</dt><dd>' + escapeHTML(p.karana) + '</dd></div>' +
          '</dl>' +
          '<div class="sun-moon-mini-grid">' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('sunrise')) + '</span><span class="timing-value">' + escapeHTML(p.sunrise) + '</span></div>' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('sunset')) + '</span><span class="timing-value">' + escapeHTML(p.sunset) + '</span></div>' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('moonrise')) + '</span><span class="timing-value">' + escapeHTML(p.moonrise) + '</span></div>' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('moonset')) + '</span><span class="timing-value">' + escapeHTML(p.moonset) + '</span></div>' +
          '</div>';
      } catch (_err) {
        contentEl.innerHTML = '<div class="panchang-error-box">' + escapeHTML(t('panchangUnavailable')) + '</div>';
      }
    }

    /* ------------------------------------------------------------------------
     * Render Dashboard Festival Card (Selected Date + Graceful Empty State)
     * ------------------------------------------------------------------------ */
    function renderDashboardFestivalCard() {
      const card = document.getElementById('dashboard-festival-card');
      if (!card) return;

      const selectedFest = getFestivalByDate(state.selectedISO);
      if (selectedFest) {
        const info = selectedFest[state.lang];
        card.innerHTML =
          '<div class="card-media-frame">' +
          buildResilientImageHTML(selectedFest.image, info.name, info.name) +
          '</div>' +
          '<div class="card-body-padded">' +
          '<p class="meta-line"><span>' + escapeHTML(t('festivalTodayBadge')) + '</span><span aria-hidden="true">·</span><span class="tabular-nums">' + escapeHTML(formatShortDate(selectedFest.date)) + '</span></p>' +
          '<h3 class="card-title-serif">' + escapeHTML(info.name) + '</h3>' +
          '<p class="card-desc">' + escapeHTML(info.shortDesc) + '</p>' +
          '<p class="card-note"><strong>' + escapeHTML(t('significanceLabel')) + ':</strong> ' + escapeHTML(info.significance) + '</p>' +
          '</div>' +
          '<footer class="feature-card-footer">' +
          '<span class="muted-meta">' + escapeHTML(info.tithi) + '</span>' +
          '<button type="button" class="text-link-btn" id="dash-explore-fest-btn">' + escapeHTML(t('exploreFestivals')) + ' →</button>' +
          '</footer>';
      } else {
        const nextList = getNextUpcomingFestivals(state.selectedISO, 1);
        const nextFest = nextList[0] || Data.FESTIVALS[0];
        const nextInfo = nextFest[state.lang];

        card.innerHTML =
          '<div class="card-media-frame">' +
          buildResilientImageHTML(nextFest.image, nextInfo.name, nextInfo.name) +
          '</div>' +
          '<div class="card-body-padded">' +
          '<p class="meta-line"><span>' + escapeHTML(t('festivalCardHeading')) + '</span><span aria-hidden="true">·</span><span class="tabular-nums">' + escapeHTML(formatShortDate(state.selectedISO)) + '</span></p>' +
          '<h3 class="card-title-serif">' + escapeHTML(t('noFestivalTitle')) + '</h3>' +
          '<p class="card-desc">' + escapeHTML(t('noFestivalDesc')) + '</p>' +
          '<div class="next-festival-callout">' +
          '<div><span class="muted-meta">' + escapeHTML(t('nextFestivalLabel')) + '</span><div class="event-item-title">' + escapeHTML(nextInfo.name) + ' · <span class="tabular-nums">' + escapeHTML(formatShortDate(nextFest.date)) + '</span></div></div>' +
          '<button type="button" class="btn btn-outline btn-sm" id="jump-next-fest-btn">' + escapeHTML(t('viewDetails')) + '</button>' +
          '</div>' +
          '</div>' +
          '<footer class="feature-card-footer">' +
          '<span class="muted-meta">' + escapeHTML(nextInfo.tithi) + '</span>' +
          '<button type="button" class="text-link-btn" id="dash-explore-fest-btn">' + escapeHTML(t('exploreFestivals')) + ' →</button>' +
          '</footer>';

        const jumpBtn = card.querySelector('#jump-next-fest-btn');
        if (jumpBtn) {
          jumpBtn.addEventListener('click', function () {
            selectDate(nextFest.date);
          });
        }
      }

      const exploreBtn = card.querySelector('#dash-explore-fest-btn');
      if (exploreBtn) {
        exploreBtn.addEventListener('click', function () {
          switchView('festivals');
        });
      }
      attachImageFallbacks(card);
    }

    /* ------------------------------------------------------------------------
     * Render Dashboard Daily History Card ("On This Day – आज के दिन")
     * ------------------------------------------------------------------------ */
    function renderDashboardHistoryCard() {
      const card = document.getElementById('dashboard-history-card');
      if (!card) return;

      const result = getStoryForDate(state.selectedISO);
      const story = result.story;
      const lang = state.historyCardLang || state.lang;
      const content = story[lang] || story.en;

      card.innerHTML =
        '<div class="card-media-frame">' +
        buildResilientImageHTML(story.image, content.title, content.title) +
        '</div>' +
        '<div class="card-body-padded">' +
        '<p class="meta-line"><span>' + escapeHTML(t('onThisDayTitle')) + '</span><span aria-hidden="true">·</span><span class="tabular-nums">' + escapeHTML(formatShortDate(state.selectedISO)) + ' (' + escapeHTML(story.year) + ')</span></p>' +
        '<h3 class="card-title-serif">' + escapeHTML(content.title) + '</h3>' +
        '<p class="card-desc">' + escapeHTML(content.summary) + '</p>' +
        '<div class="inline-lang-toggle" role="group" aria-label="Story language">' +
        '<button type="button" class="mini-lang-btn' + (lang === 'en' ? ' is-active' : '') + '" data-story-lang="en">EN</button>' +
        '<button type="button" class="mini-lang-btn font-devanagari' + (lang === 'hi' ? ' is-active' : '') + '" data-story-lang="hi">हिंदी</button>' +
        '<button type="button" class="mini-lang-btn font-devanagari' + (lang === 'mr' ? ' is-active' : '') + '" data-story-lang="mr">मराठी</button>' +
        '</div>' +
        '</div>' +
        '<footer class="feature-card-footer">' +
        '<span class="muted-meta">' + escapeHTML(result.isExactDate ? t('archiveBadge') : t('monthlyChronicleNote')) + '</span>' +
        '<div class="footer-action-group">' +
        '<button type="button" class="text-link-btn" id="dash-read-story-btn">' + escapeHTML(t('readMore')) + '</button>' +
        '<button type="button" class="text-link-btn" id="dash-explore-hist-btn">' + escapeHTML(t('exploreHistory')) + ' →</button>' +
        '</div>' +
        '</footer>';

      card.querySelectorAll('[data-story-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.historyCardLang = btn.getAttribute('data-story-lang');
          renderDashboardHistoryCard();
        });
      });

      const readBtn = card.querySelector('#dash-read-story-btn');
      if (readBtn) {
        readBtn.addEventListener('click', function () {
          openStoryModal(story, lang);
        });
      }

      const exploreBtn = card.querySelector('#dash-explore-hist-btn');
      if (exploreBtn) {
        exploreBtn.addEventListener('click', function () {
          switchView('history');
        });
      }

      attachImageFallbacks(card);
    }

    /* ------------------------------------------------------------------------
     * Render Sidebar Personal Events Card
     * ------------------------------------------------------------------------ */
    function renderSidebarEvents() {
      const listEl = document.getElementById('sidebar-events-list');
      const subEl = document.getElementById('sidebar-events-subtitle');
      if (!listEl) return;

      const selectedEvents = getEventsForDate(state.selectedISO);
      const upcoming = getUpcomingEvents(state.todayISO);

      if (subEl) {
        subEl.textContent =
          selectedEvents.length > 0
            ? t('eventsOnSelectedDate') + ' (' + selectedEvents.length + ')'
            : t('upcomingEventsTitle') + ' (' + upcoming.length + ')';
      }

      const displayList = selectedEvents.length > 0 ? selectedEvents : upcoming.slice(0, 4);

      if (displayList.length === 0) {
        listEl.innerHTML =
          '<div class="empty-state-box">' +
          '<p class="empty-state-title">' + escapeHTML(t('noEventsSelectedDate')) + '</p>' +
          '<p class="empty-state-desc">' + escapeHTML(t('noUpcomingEvents')) + '</p>' +
          '</div>';
        return;
      }

      listEl.innerHTML = displayList
        .map(function (ev) {
          return (
            '<div class="event-item">' +
            '<div class="event-item-info">' +
            '<span class="event-item-title">' + escapeHTML(ev.title) + '</span>' +
            '<span class="event-item-meta">' + escapeHTML(formatShortDate(ev.date)) + ' · ' + escapeHTML(formatTime12(ev.time)) + ' · ' + escapeHTML(getCategoryLabel(ev.category)) + '</span>' +
            '<span class="event-item-meta">' + escapeHTML(getReminderLabel(ev.reminder)) + '</span>' +
            '</div>' +
            '<div class="event-item-actions">' +
            '<button type="button" class="icon-btn-sm" data-edit-event="' + escapeHTML(ev.id) + '" aria-label="Edit ' + escapeHTML(ev.title) + '">' +
            '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
            '</button>' +
            '<button type="button" class="icon-btn-sm" data-delete-event="' + escapeHTML(ev.id) + '" aria-label="Delete ' + escapeHTML(ev.title) + '">' +
            '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
            '</button>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      bindEventItemButtons(listEl);
    }

    function bindEventItemButtons(container) {
      container.querySelectorAll('[data-edit-event]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-edit-event');
          const found = state.events.find(function (e) { return e.id === id; });
          if (found) openEventModal(found);
        });
      });

      container.querySelectorAll('[data-delete-event]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-delete-event');
          openConfirmModal(t('deleteEventConfirmTitle'), t('deleteEventConfirmDesc'), t('confirmDelete'), function () {
            state.events = state.events.filter(function (e) { return e.id !== id; });
            StorageManager.saveEvents(state.events);
            renderAll();
            showToast(t('toastEventDeleted'));
          });
        });
      });

      container.querySelectorAll('[data-jump-event-date]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const iso = btn.getAttribute('data-jump-event-date');
          selectDate(iso);
          switchView('calendar');
        });
      });
    }

    /* ------------------------------------------------------------------------
     * Render View 2: Festival Explorer
     * ------------------------------------------------------------------------ */
    function renderFestivalsView() {
      const yearSelect = document.getElementById('festival-year-select');
      const monthBar = document.getElementById('festival-month-filters');
      const grid = document.getElementById('festival-cards-grid');
      const upcomingGrid = document.getElementById('upcoming-festivals-grid');

      if (yearSelect) yearSelect.value = String(state.festivalYear);

      // Month filter buttons
      if (monthBar) {
        const monthsShort = Data.TRANSLATIONS[state.lang].monthsShort;
        let buttonsHTML =
          '<button type="button" class="filter-tab-btn' +
          (state.festivalMonth === 'all' ? ' is-active' : '') +
          '" data-fest-month="all">' +
          escapeHTML(t('allMonths')) +
          '</button>';

        monthsShort.forEach(function (mLabel, idx) {
          const mVal = String(idx + 1);
          buttonsHTML +=
            '<button type="button" class="filter-tab-btn' +
            (state.festivalMonth === mVal ? ' is-active' : '') +
            '" data-fest-month="' +
            mVal +
            '">' +
            escapeHTML(mLabel) +
            '</button>';
        });

        monthBar.innerHTML = buttonsHTML;
        monthBar.querySelectorAll('[data-fest-month]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.festivalMonth = btn.getAttribute('data-fest-month');
            renderFestivalsView();
          });
        });
      }

      if (grid) {
        const isYearVerified = Data.VERIFIED_FESTIVAL_YEARS.indexOf(state.festivalYear) !== -1;
        if (!isYearVerified) {
          grid.innerHTML =
            '<div class="empty-state-box" style="grid-column:1/-1">' +
            '<h2 class="empty-state-title">' + escapeHTML(t('festivalYearUnavailableTitle')) + ' (' + state.festivalYear + ')</h2>' +
            '<p class="empty-state-desc">' + escapeHTML(t('festivalYearUnavailableDesc')) + '</p>' +
            '</div>';
        } else {
          const query = state.festivalSearch.trim().toLowerCase();
          const filtered = Data.FESTIVALS.filter(function (f) {
            if (f.year !== state.festivalYear) return false;
            if (state.festivalMonth !== 'all' && String(f.month) !== state.festivalMonth) return false;
            if (!query) return true;
            const en = f.en;
            const loc = f[state.lang];
            return (
              en.name.toLowerCase().indexOf(query) !== -1 ||
              loc.name.toLowerCase().indexOf(query) !== -1 ||
              loc.shortDesc.toLowerCase().indexOf(query) !== -1
            );
          });

          if (filtered.length === 0) {
            grid.innerHTML =
              '<div class="empty-state-box" style="grid-column:1/-1">' +
              '<p class="empty-state-title">' + escapeHTML(t('noFestivalsMatch')) + '</p>' +
              '</div>';
          } else {
            grid.innerHTML = filtered
              .map(function (f) {
                const info = f[state.lang];
                return (
                  '<article class="surface-card feature-card">' +
                  '<div class="card-media-frame">' +
                  buildResilientImageHTML(f.image, info.name, info.name) +
                  '</div>' +
                  '<div class="card-body-padded">' +
                  '<p class="meta-line"><span class="tabular-nums">' + escapeHTML(formatShortDate(f.date)) + '</span><span aria-hidden="true">·</span><span>' + escapeHTML(info.tithi) + '</span></p>' +
                  '<h2 class="card-title-serif">' + escapeHTML(info.name) + '</h2>' +
                  '<p class="card-desc">' + escapeHTML(info.shortDesc) + '</p>' +
                  '<p class="card-note"><strong>' + escapeHTML(t('significanceLabel')) + ':</strong> ' + escapeHTML(info.significance) + '</p>' +
                  '</div>' +
                  '<footer class="feature-card-footer">' +
                  '<span class="muted-meta">' + escapeHTML(f.hi.name) + '</span>' +
                  '<button type="button" class="text-link-btn" data-jump-fest-date="' + escapeHTML(f.date) + '">' + escapeHTML(t('jumpToDate')) + ' →</button>' +
                  '</footer>' +
                  '</article>'
                );
              })
              .join('');

            grid.querySelectorAll('[data-jump-fest-date]').forEach(function (btn) {
              btn.addEventListener('click', function () {
                selectDate(btn.getAttribute('data-jump-fest-date'));
                switchView('calendar');
              });
            });
            attachImageFallbacks(grid);
          }
        }
      }

      // Upcoming Festivals Timeline (dynamic from system today)
      if (upcomingGrid) {
        const upcoming = getNextUpcomingFestivals(state.todayISO, 4);
        upcomingGrid.innerHTML = upcoming
          .map(function (f) {
            const info = f[state.lang];
            return (
              '<button type="button" class="upcoming-tile" data-jump-fest-date="' + escapeHTML(f.date) + '">' +
              '<span class="eyebrow-text tabular-nums">' + escapeHTML(formatShortDate(f.date)) + '</span>' +
              '<span class="card-title-serif">' + escapeHTML(info.name) + '</span>' +
              '<span class="muted-meta">' + escapeHTML(info.tithi) + '</span>' +
              '</button>'
            );
          })
          .join('');

        upcomingGrid.querySelectorAll('[data-jump-fest-date]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            selectDate(btn.getAttribute('data-jump-fest-date'));
            switchView('calendar');
          });
        });
      }
    }

    /* ------------------------------------------------------------------------
     * Render View 3: Detailed Nagpur Panchang
     * ------------------------------------------------------------------------ */
    function renderDetailedPanchangView() {
      const dateInput = document.getElementById('panchang-date-input');
      const dateLabel = document.getElementById('detailed-panchang-date-label');
      const container = document.getElementById('detailed-panchang-container');

      if (dateInput) dateInput.value = state.selectedISO;
      if (dateLabel) dateLabel.textContent = formatDisplayDate(state.selectedISO);
      if (!container) return;

      try {
        const p = getLocalizedPanchang(state.selectedISO);
        container.innerHTML =
          '<section class="surface-card">' +
          '<h2 class="section-heading" style="padding-bottom:12px;border-bottom:1px solid var(--border-subtle);margin-bottom:8px;">' + escapeHTML(t('panchangElementsHeading')) + '</h2>' +
          '<dl class="panchang-list">' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('tithi')) + '</dt><dd>' + escapeHTML(p.tithi) + (p.tithiEnd ? '<span class="panchang-subval tabular-nums">' + escapeHTML(t('untilLabel')) + ' ' + escapeHTML(p.tithiEnd) + ' IST</span>' : '') + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('nakshatra')) + '</dt><dd>' + escapeHTML(p.nakshatra) + ' (Pada ' + p.nakshatraPada + ')' + (p.nakshatraEnd ? '<span class="panchang-subval tabular-nums">' + escapeHTML(t('untilLabel')) + ' ' + escapeHTML(p.nakshatraEnd) + ' IST</span>' : '') + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('yoga')) + '</dt><dd>' + escapeHTML(p.yoga) + (p.yogaEnd ? '<span class="panchang-subval tabular-nums">' + escapeHTML(t('untilLabel')) + ' ' + escapeHTML(p.yogaEnd) + ' IST</span>' : '') + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('karana')) + '</dt><dd>' + escapeHTML(p.karana) + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('vara')) + '</dt><dd>' + escapeHTML(p.vara) + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('masa')) + '</dt><dd>' + escapeHTML(p.masa) + ' · ' + escapeHTML(p.ritu) + '</dd></div>' +
          '<div class="panchang-row"><dt>' + escapeHTML(t('samvat')) + '</dt><dd class="tabular-nums">' + p.vikramSamvat + ' (Shaka ' + p.shakaSamvat + ')</dd></div>' +
          '</dl>' +
          '<p class="card-note" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-subtle);">' + escapeHTML(t('panchangNote')) + '</p>' +
          '</section>' +
          '<div class="panchang-side-stack">' +
          '<section class="surface-card">' +
          '<h2 class="card-title-serif">' + escapeHTML(t('solarLunarTitle')) + '</h2>' +
          '<div class="sun-moon-mini-grid">' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('sunrise')) + '</span><span class="timing-value">' + escapeHTML(p.sunrise) + '</span></div>' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('sunset')) + '</span><span class="timing-value">' + escapeHTML(p.sunset) + '</span></div>' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('moonrise')) + '</span><span class="timing-value">' + escapeHTML(p.moonrise) + '</span></div>' +
          '<div class="timing-tile"><span class="timing-label">' + escapeHTML(t('moonset')) + '</span><span class="timing-value">' + escapeHTML(p.moonset) + '</span></div>' +
          '</div>' +
          '<div class="timing-tile" style="margin-top:10px;"><span class="timing-label">' + escapeHTML(t('dayLength')) + '</span><span class="timing-value">' + escapeHTML(p.dayLength) + '</span></div>' +
          '</section>' +
          '<section class="surface-card">' +
          '<h2 class="card-title-serif">' + escapeHTML(t('muhuratTitle')) + '</h2>' +
          '<div class="muhurat-list">' +
          '<div class="muhurat-row"><div class="muhurat-name-group"><span class="muhurat-name">' + escapeHTML(t('abhijitMuhurat')) + '</span><span class="muhurat-status status-shubh">' + escapeHTML(t('shubhLabel')) + '</span></div><span class="timing-value">' + escapeHTML(p.abhijitMuhurat) + '</span></div>' +
          '<div class="muhurat-row"><div class="muhurat-name-group"><span class="muhurat-name">' + escapeHTML(t('brahmaMuhurat')) + '</span><span class="muhurat-status status-shubh">' + escapeHTML(t('shubhLabel')) + '</span></div><span class="timing-value">' + escapeHTML(p.brahmaMuhurat) + '</span></div>' +
          '<div class="muhurat-row"><div class="muhurat-name-group"><span class="muhurat-name">' + escapeHTML(t('rahuKaal')) + '</span><span class="muhurat-status status-ashubh">' + escapeHTML(t('ashubhLabel')) + '</span></div><span class="timing-value">' + escapeHTML(p.rahuKaal) + '</span></div>' +
          '<div class="muhurat-row"><div class="muhurat-name-group"><span class="muhurat-name">' + escapeHTML(t('yamaganda')) + '</span><span class="muhurat-status status-caution">' + escapeHTML(t('cautionLabel')) + '</span></div><span class="timing-value">' + escapeHTML(p.yamaganda) + '</span></div>' +
          '<div class="muhurat-row"><div class="muhurat-name-group"><span class="muhurat-name">' + escapeHTML(t('gulikaKaal')) + '</span><span class="muhurat-status status-caution">' + escapeHTML(t('cautionLabel')) + '</span></div><span class="timing-value">' + escapeHTML(p.gulikaKaal) + '</span></div>' +
          '</div>' +
          '</section>' +
          '</div>';
      } catch (_err) {
        container.innerHTML = '<div class="panchang-error-box" style="grid-column:1/-1">' + escapeHTML(t('panchangUnavailable')) + '</div>';
      }
    }

    /* ------------------------------------------------------------------------
     * Render View 4: History Explorer ("On This Day – आज के दिन")
     * ------------------------------------------------------------------------ */
    function getHistoryCategoryName(cat) {
      const map = {
        'indian-history': 'catIndianHistory',
        personality: 'catPersonality',
        observance: 'catObservance',
        culture: 'catCulture'
      };
      return t(map[cat] || 'catCulture');
    }

    function renderHistoryView() {
      const dateInput = document.getElementById('history-date-input');
      const catBar = document.getElementById('history-category-filters');
      const leadEl = document.getElementById('history-lead-section');
      const gridEl = document.getElementById('history-archive-grid');

      if (dateInput) dateInput.value = state.selectedISO;

      if (catBar) {
        const cats = [
          { id: 'all', label: t('allCategories') },
          { id: 'indian-history', label: t('catIndianHistory') },
          { id: 'personality', label: t('catPersonality') },
          { id: 'observance', label: t('catObservance') },
          { id: 'culture', label: t('catCulture') }
        ];
        catBar.innerHTML = cats
          .map(function (c) {
            return (
              '<button type="button" class="filter-tab-btn' +
              (state.historyCategory === c.id ? ' is-active' : '') +
              '" data-hist-cat="' +
              c.id +
              '">' +
              escapeHTML(c.label) +
              '</button>'
            );
          })
          .join('');

        catBar.querySelectorAll('[data-hist-cat]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.historyCategory = btn.getAttribute('data-hist-cat');
            renderHistoryView();
          });
        });
      }

      // Lead feature story for currently selected date
      if (leadEl) {
        const res = getStoryForDate(state.selectedISO);
        const s = res.story;
        const info = s[state.lang] || s.en;
        leadEl.innerHTML =
          '<article class="surface-card history-lead-card">' +
          '<div class="history-lead-media">' +
          buildResilientImageHTML(s.image, info.title, info.title) +
          '</div>' +
          '<div class="history-lead-content">' +
          '<p class="meta-line"><span>' + escapeHTML(getHistoryCategoryName(s.category)) + '</span><span aria-hidden="true">·</span><span class="tabular-nums">' + escapeHTML(formatShortDate(state.selectedISO)) + ' (' + escapeHTML(s.year) + ')</span></p>' +
          '<h2 class="section-heading">' + escapeHTML(info.title) + '</h2>' +
          '<p class="card-desc">' + escapeHTML(info.fullStory) + '</p>' +
          '<p class="muted-meta">' + escapeHTML(res.isExactDate ? t('archiveBadge') : t('monthlyChronicleNote')) + '</p>' +
          '</div>' +
          '</article>';
        attachImageFallbacks(leadEl);
      }

      // Archive Grid of predefined stories
      if (gridEl) {
        const query = state.historySearch.trim().toLowerCase();
        const filtered = Data.HISTORICAL_STORIES.filter(function (s) {
          if (state.historyCategory !== 'all' && s.category !== state.historyCategory) return false;
          if (!query) return true;
          const loc = s[state.lang] || s.en;
          return (
            s.en.title.toLowerCase().indexOf(query) !== -1 ||
            loc.title.toLowerCase().indexOf(query) !== -1 ||
            loc.summary.toLowerCase().indexOf(query) !== -1 ||
            String(s.year).indexOf(query) !== -1
          );
        });

        if (filtered.length === 0) {
          gridEl.innerHTML =
            '<div class="empty-state-box" style="grid-column:1/-1">' +
            '<p class="empty-state-title">' + escapeHTML(t('noHistoryMatch')) + '</p>' +
            '</div>';
        } else {
          gridEl.innerHTML = filtered
            .map(function (s) {
              const loc = s[state.lang] || s.en;
              const parts = s.monthDay.split('-').map(Number);
              const dateDisplay = parts[1] + ' ' + Data.TRANSLATIONS[state.lang].monthsShort[parts[0] - 1];
              return (
                '<article class="surface-card feature-card">' +
                '<div class="card-media-frame">' +
                buildResilientImageHTML(s.image, loc.title, loc.title) +
                '</div>' +
                '<div class="card-body-padded">' +
                '<p class="meta-line"><span>' + escapeHTML(getHistoryCategoryName(s.category)) + '</span><span aria-hidden="true">·</span><span class="tabular-nums">' + escapeHTML(dateDisplay) + ' · ' + escapeHTML(s.year) + '</span></p>' +
                '<h3 class="card-title-serif">' + escapeHTML(loc.title) + '</h3>' +
                '<p class="card-desc">' + escapeHTML(loc.summary) + '</p>' +
                '</div>' +
                '<footer class="feature-card-footer">' +
                '<span class="muted-meta">' + escapeHTML(t('archiveBadge')) + '</span>' +
                '<button type="button" class="text-link-btn" data-open-story="' + escapeHTML(s.id) + '">' + escapeHTML(t('readMore')) + ' →</button>' +
                '</footer>' +
                '</article>'
              );
            })
            .join('');

          gridEl.querySelectorAll('[data-open-story]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              const id = btn.getAttribute('data-open-story');
              const found = Data.HISTORICAL_STORIES.find(function (s) { return s.id === id; });
              if (found) openStoryModal(found, state.lang);
            });
          });
          attachImageFallbacks(gridEl);
        }
      }
    }

    /* ------------------------------------------------------------------------
     * Render View 5: My Events Management Page
     * ------------------------------------------------------------------------ */
    function renderEventsView() {
      const catBar = document.getElementById('events-category-filters');
      const grid = document.getElementById('events-management-grid');
      const clearBtn = document.getElementById('clear-all-events-btn');

      if (clearBtn) {
        clearBtn.disabled = state.events.length === 0;
      }

      if (catBar) {
        const cats = [
          { id: 'all', label: t('allCategories') },
          { id: 'Personal', label: t('catPersonal') },
          { id: 'Education', label: t('catEducation') },
          { id: 'Work', label: t('catWork') },
          { id: 'Family', label: t('catFamily') },
          { id: 'Important', label: t('catImportant') }
        ];
        catBar.innerHTML = cats
          .map(function (c) {
            return (
              '<button type="button" class="filter-tab-btn' +
              (state.eventsCategory === c.id ? ' is-active' : '') +
              '" data-ev-cat="' +
              c.id +
              '">' +
              escapeHTML(c.label) +
              '</button>'
            );
          })
          .join('');

        catBar.querySelectorAll('[data-ev-cat]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.eventsCategory = btn.getAttribute('data-ev-cat');
            renderEventsView();
          });
        });
      }

      if (!grid) return;

      const query = state.eventsSearch.trim().toLowerCase();
      const filtered = state.events
        .filter(function (ev) {
          if (state.eventsCategory !== 'all' && ev.category !== state.eventsCategory) return false;
          if (!query) return true;
          return (
            ev.title.toLowerCase().indexOf(query) !== -1 ||
            (ev.description || '').toLowerCase().indexOf(query) !== -1
          );
        })
        .sort(function (a, b) {
          return (a.date + ' ' + a.time).localeCompare(b.date + ' ' + b.time);
        });

      const upcoming = filtered.filter(function (ev) {
        return ev.date >= state.todayISO;
      });

      function buildEventListMarkup(items, emptyText) {
        if (items.length === 0) {
          return '<div class="empty-state-box"><p class="empty-state-desc">' + escapeHTML(emptyText) + '</p></div>';
        }
        return (
          '<div class="events-stack">' +
          items
            .map(function (ev) {
              return (
                '<div class="event-item">' +
                '<div class="event-item-info">' +
                '<span class="event-item-title">' + escapeHTML(ev.title) + '</span>' +
                '<span class="event-item-meta">' + escapeHTML(formatDisplayDate(ev.date)) + ' · ' + escapeHTML(formatTime12(ev.time)) + ' · ' + escapeHTML(getCategoryLabel(ev.category)) + ' · ' + escapeHTML(getReminderLabel(ev.reminder)) + '</span>' +
                (ev.description ? '<p class="event-item-desc">' + escapeHTML(ev.description) + '</p>' : '') +
                '<div style="margin-top:6px"><button type="button" class="text-link-btn" data-jump-event-date="' + escapeHTML(ev.date) + '">' + escapeHTML(t('jumpToDate')) + ' →</button></div>' +
                '</div>' +
                '<div class="event-item-actions">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-edit-event="' + escapeHTML(ev.id) + '">' + escapeHTML(t('edit')) + '</button>' +
                '<button type="button" class="btn btn-danger-outline btn-sm" data-delete-event="' + escapeHTML(ev.id) + '">' + escapeHTML(t('delete')) + '</button>' +
                '</div>' +
                '</div>'
              );
            })
            .join('') +
          '</div>'
        );
      }

      grid.innerHTML =
        '<section class="surface-card">' +
        '<h2 class="section-heading" style="margin-bottom:14px;">' + escapeHTML(t('upcomingEventsTitle')) + ' (' + upcoming.length + ')</h2>' +
        buildEventListMarkup(upcoming, t('noUpcomingEvents')) +
        '</section>' +
        '<section class="surface-card">' +
        '<h2 class="section-heading" style="margin-bottom:14px;">' + escapeHTML(t('allEventsTitle')) + ' (' + filtered.length + ')</h2>' +
        buildEventListMarkup(filtered, t('noUpcomingEvents')) +
        '</section>';

      bindEventItemButtons(grid);
    }

    /* ------------------------------------------------------------------------
     * Render Notification & Reminders Panel + Browser Notification API
     * ------------------------------------------------------------------------ */
    function getNotificationPermissionState() {
      if (typeof Notification === 'undefined') return 'unsupported';
      return Notification.permission; // 'default' | 'granted' | 'denied'
    }

    function renderNotificationPanel() {
      const statusEl = document.getElementById('notif-permission-status');
      const enableBtn = document.getElementById('enable-notif-btn');
      const listEl = document.getElementById('notif-panel-list');
      const badgeEl = document.getElementById('notif-badge');
      const eventToggle = document.getElementById('pref-event-alerts');
      const festToggle = document.getElementById('pref-festival-alerts');

      if (eventToggle) eventToggle.checked = state.prefs.eventAlerts;
      if (festToggle) festToggle.checked = state.prefs.festivalAlerts;

      const perm = getNotificationPermissionState();
      if (statusEl) {
        if (perm === 'granted') statusEl.textContent = t('notifStatusGranted');
        else if (perm === 'denied') statusEl.textContent = t('notifStatusDenied');
        else if (perm === 'unsupported') statusEl.textContent = t('notifStatusUnsupported');
        else statusEl.textContent = t('notifStatusDefault');
      }
      if (enableBtn) {
        enableBtn.hidden = perm === 'granted' || perm === 'unsupported';
      }

      const todayEvents = getEventsForDate(state.todayISO);
      const upcomingEvents = getUpcomingEvents(CalendarUtils.addDaysISO(state.todayISO, 1)).slice(0, 4);
      const upcomingFests = state.prefs.festivalAlerts ? getNextUpcomingFestivals(state.todayISO, 3) : [];

      const totalAlerts = todayEvents.length + upcomingEvents.length + upcomingFests.length;
      if (badgeEl) {
        badgeEl.textContent = String(totalAlerts);
        badgeEl.hidden = totalAlerts === 0;
      }

      if (!listEl) return;

      if (totalAlerts === 0) {
        listEl.innerHTML = '<div style="padding:18px 16px" class="muted-meta">' + escapeHTML(t('notifEmpty')) + '</div>';
        return;
      }

      let html = '';
      if (todayEvents.length > 0) {
        html += '<div class="notif-group-heading">' + escapeHTML(t('notifTodaysEvents')) + '</div>';
        todayEvents.forEach(function (ev) {
          html +=
            '<button type="button" class="notif-item-btn" data-notif-date="' + escapeHTML(ev.date) + '">' +
            '<span class="notif-item-title">' + escapeHTML(ev.title) + '</span>' +
            '<span class="notif-item-meta">' + escapeHTML(formatTime12(ev.time)) + ' · ' + escapeHTML(getReminderLabel(ev.reminder)) + '</span>' +
            '</button>';
        });
      }

      if (upcomingEvents.length > 0) {
        html += '<div class="notif-group-heading">' + escapeHTML(t('notifUpcomingReminders')) + '</div>';
        upcomingEvents.forEach(function (ev) {
          html +=
            '<button type="button" class="notif-item-btn" data-notif-date="' + escapeHTML(ev.date) + '">' +
            '<span class="notif-item-title">' + escapeHTML(ev.title) + '</span>' +
            '<span class="notif-item-meta">' + escapeHTML(formatShortDate(ev.date)) + ' · ' + escapeHTML(formatTime12(ev.time)) + '</span>' +
            '</button>';
        });
      }

      if (upcomingFests.length > 0) {
        html += '<div class="notif-group-heading">' + escapeHTML(t('notifFestivalReminders')) + '</div>';
        upcomingFests.forEach(function (f) {
          const info = f[state.lang];
          html +=
            '<button type="button" class="notif-item-btn" data-notif-date="' + escapeHTML(f.date) + '">' +
            '<span class="notif-item-title">' + escapeHTML(info.name) + '</span>' +
            '<span class="notif-item-meta">' + escapeHTML(formatShortDate(f.date)) + ' · ' + escapeHTML(info.tithi) + '</span>' +
            '</button>';
        });
      }

      listEl.innerHTML = html;
      listEl.querySelectorAll('[data-notif-date]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const iso = btn.getAttribute('data-notif-date');
          document.getElementById('notif-panel').hidden = true;
          document.getElementById('notif-toggle-btn').setAttribute('aria-expanded', 'false');
          selectDate(iso);
          switchView('calendar');
        });
      });
    }

    function checkUpcomingReminders() {
      if (!state.prefs.eventAlerts) return;
      const sentMap = StorageManager.loadSentNotifications();
      const dueList = ReminderUtils.findDueReminders(state.events, Date.now(), sentMap);

      dueList.forEach(function (item) {
        const ev = item.event;
        StorageManager.markNotificationSent(item.dedupeKey);
        const bodyText = formatShortDate(ev.date) + ' · ' + formatTime12(ev.time) + ' (' + getCategoryLabel(ev.category) + ')';
        showToast(ev.title + ' — ' + bodyText);

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('AI Based Calendar: ' + ev.title, {
              body: bodyText + (ev.description ? ' — ' + ev.description : ''),
              tag: item.dedupeKey
            });
          } catch (_err) {
            // Gracefully ignore restricted iframe notification errors
          }
        }
      });
    }

    /* ------------------------------------------------------------------------
     * Modals: Add/Edit Event, Confirmation, Story Detail
     * ------------------------------------------------------------------------ */
    const eventModal = document.getElementById('event-modal');
    const confirmModal = document.getElementById('confirm-modal');
    const storyModal = document.getElementById('story-modal');
    const aiDrawer = document.getElementById('ai-drawer');

    function clearFormErrors() {
      ['err-event-title', 'err-event-date', 'err-event-time'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = '';
          el.hidden = true;
        }
      });
    }

    function openEventModal(existingOrDraft, isNewDraft) {
      clearFormErrors();
      const modalTitle = document.getElementById('event-modal-title');
      const submitBtn = document.getElementById('save-event-submit-btn');
      const idInput = document.getElementById('event-id-input');
      const titleInput = document.getElementById('event-title-input');
      const dateInput = document.getElementById('event-date-input');
      const timeInput = document.getElementById('event-time-input');
      const catInput = document.getElementById('event-category-input');
      const remInput = document.getElementById('event-reminder-input');
      const descInput = document.getElementById('event-desc-input');

      const isEdit = existingOrDraft && existingOrDraft.id && !isNewDraft;
      modalTitle.textContent = isEdit ? t('editEventModalTitle') : t('addEventModalTitle');
      submitBtn.textContent = isEdit ? t('updateEvent') : t('saveEvent');

      idInput.value = isEdit ? existingOrDraft.id : '';
      titleInput.value = existingOrDraft ? existingOrDraft.title || '' : '';
      dateInput.value = existingOrDraft ? existingOrDraft.date || state.selectedISO : state.selectedISO;
      timeInput.value = existingOrDraft ? existingOrDraft.time || '10:00' : '10:00';
      catInput.value = existingOrDraft ? existingOrDraft.category || 'Personal' : 'Personal';
      remInput.value = existingOrDraft ? existingOrDraft.reminder || '30m' : '30m';
      descInput.value = existingOrDraft ? existingOrDraft.description || '' : '';

      if (eventModal && typeof eventModal.showModal === 'function') {
        eventModal.showModal();
        titleInput.focus();
      }
    }

    function openConfirmModal(titleText, descText, okLabel, onConfirm) {
      document.getElementById('confirm-modal-title').textContent = titleText;
      document.getElementById('confirm-modal-desc').textContent = descText;
      document.getElementById('confirm-ok-btn').textContent = okLabel;
      state.confirmAction = onConfirm;
      if (confirmModal && typeof confirmModal.showModal === 'function') {
        confirmModal.showModal();
      }
    }

    function openStoryModal(story, lang) {
      const content = story[lang] || story.en;
      document.getElementById('story-modal-meta').textContent =
        getHistoryCategoryName(story.category) + ' · ' + story.year + ' · ' + t('archiveBadge');
      document.getElementById('story-modal-title').textContent = content.title;

      const body = document.getElementById('story-modal-body');
      body.innerHTML =
        '<div class="card-media-frame" style="border-radius:8px;">' +
        buildResilientImageHTML(story.image, content.title, content.title) +
        '</div>' +
        '<p class="dialog-body-text">' + escapeHTML(content.fullStory) + '</p>';
      attachImageFallbacks(body);

      if (storyModal && typeof storyModal.showModal === 'function') {
        storyModal.showModal();
      }
    }

    /* ------------------------------------------------------------------------
     * AI Calendar Assistant (Gemini API Proxy + Honest Local Demo Fallback)
     * ------------------------------------------------------------------------ */
    function renderAIPromptChips() {
      const chipsEl = document.getElementById('ai-prompt-chips');
      if (!chipsEl) return;
      const prompts = Data.TRANSLATIONS[state.lang].aiPrompts || Data.TRANSLATIONS.en.aiPrompts;
      chipsEl.innerHTML = prompts
        .map(function (promptText) {
          return '<button type="button" class="ai-prompt-chip">' + escapeHTML(promptText) + '</button>';
        })
        .join('');

      chipsEl.querySelectorAll('.ai-prompt-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          handleAIUserQuery(chip.textContent);
        });
      });
    }

    function updateAIModeLabel() {
      const modeEl = document.getElementById('ai-mode-label');
      if (!modeEl) return;
      if (state.aiLiveAvailable === true) {
        modeEl.textContent = t('aiModeLive');
      } else if (state.aiLiveAvailable === false) {
        modeEl.textContent = t('aiModeDemo');
      } else {
        modeEl.textContent = t('aiSub');
      }
    }

    function appendAIMessage(role, text, eventDraft) {
      const box = document.getElementById('ai-messages');
      if (!box) return;
      const msg = document.createElement('div');
      msg.className = 'ai-msg ' + (role === 'user' ? 'ai-msg-user' : 'ai-msg-bot');
      msg.textContent = text;

      if (eventDraft && role === 'bot') {
        const wrap = document.createElement('div');
        wrap.className = 'ai-action-wrap';

        const summary = document.createElement('div');
        summary.className = 'muted-meta tabular-nums';
        summary.textContent =
          eventDraft.title + ' · ' + formatShortDate(eventDraft.date) + ' · ' + formatTime12(eventDraft.time);
        wrap.appendChild(summary);

        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'btn btn-primary btn-sm';
        actionBtn.textContent = t('aiCreateEventAction');
        actionBtn.addEventListener('click', function () {
          if (aiDrawer) aiDrawer.close();
          openEventModal(eventDraft, true);
        });
        wrap.appendChild(actionBtn);
        msg.appendChild(wrap);
      }

      box.appendChild(msg);
      box.scrollTop = box.scrollHeight;
      return msg;
    }

    function buildVerifiedCalendarContext() {
      let panchang = null;
      try {
        panchang = getLocalizedPanchang(state.selectedISO);
      } catch (_err) {
        panchang = null;
      }

      const festToday = getFestivalByDate(state.selectedISO);
      const nextFests = getNextUpcomingFestivals(state.selectedISO, 4).map(function (f) {
        return {
          name: f[state.lang].name,
          date: f.date,
          tithi: f[state.lang].tithi,
          significance: f[state.lang].significance
        };
      });
      const storyRes = getStoryForDate(state.selectedISO);
      const storyInfo = storyRes.story[state.lang] || storyRes.story.en;

      return {
        language: state.lang,
        todayISO: state.todayISO,
        selectedISO: state.selectedISO,
        selectedDateReadable: formatDisplayDate(state.selectedISO),
        nagpurPanchang: panchang,
        festivalOnSelectedDate: festToday ? festToday[state.lang] : null,
        upcomingFestivals: nextFests,
        historicalStory: {
          title: storyInfo.title,
          year: storyRes.story.year,
          summary: storyInfo.summary,
          source: 'Predefined Historical Archive'
        },
        upcomingEvents: getUpcomingEvents(state.todayISO).slice(0, 8)
      };
    }

    function buildOfflineDemoReply(query, ctx, draft) {
      const q = query.toLowerCase();
      const lang = state.lang;

      if (draft) {
        return (
          '[' + t('aiModeDemo') + ']\n' +
          t('aiEventDraftReady') + '\n' +
          draft.title + ' — ' + formatDisplayDate(draft.date) + ' at ' + formatTime12(draft.time)
        );
      }

      if (/(panchang|tithi|nakshatra|sunrise|sunset|rahu|पंचांग|तिथि|तिथी|नक्षत्र|सूर्योदय)/.test(q)) {
        if (!ctx.nagpurPanchang) {
          return '[' + t('aiModeDemo') + ']\n' + t('panchangUnavailable');
        }
        const p = ctx.nagpurPanchang;
        return (
          '[' + t('aiModeDemo') + ']\n' +
          t('nagpurPanchangTitle') + ' (' + formatShortDate(ctx.selectedISO) + '):\n' +
          '• ' + t('tithi') + ': ' + p.tithi + '\n' +
          '• ' + t('nakshatra') + ': ' + p.nakshatra + '\n' +
          '• ' + t('yoga') + ': ' + p.yoga + ' · ' + t('karana') + ': ' + p.karana + '\n' +
          '• ' + t('sunrise') + ': ' + p.sunrise + ' · ' + t('sunset') + ': ' + p.sunset + '\n' +
          '• ' + t('abhijitMuhurat') + ': ' + p.abhijitMuhurat + '\n' +
          '• ' + t('rahuKaal') + ': ' + p.rahuKaal
        );
      }

      if (/(festival|diwali|holi|next festival|त्योहार|सण|उत्सव)/.test(q)) {
        const list = ctx.upcomingFestivals
          .map(function (f) { return '• ' + f.name + ' (' + formatShortDate(f.date) + ') — ' + f.tithi; })
          .join('\n');
        return '[' + t('aiModeDemo') + ']\n' + t('upcomingTimelineTitle') + ':\n' + list;
      }

      if (/(history|on this day|historical|इतिहास|ऐतिहासिक|आज के दिन|आजच्या)/.test(q)) {
        return (
          '[' + t('aiModeDemo') + ']\n' +
          ctx.historicalStory.title + ' (' + ctx.historicalStory.year + '):\n' +
          ctx.historicalStory.summary
        );
      }

      if (/(event|schedule|upcoming|कार्यक्रम|वेळापत्रक)/.test(q) && !/(plan|प्लान|नियोजित)/.test(q)) {
        if (ctx.upcomingEvents.length === 0) {
          return '[' + t('aiModeDemo') + ']\n' + t('noUpcomingEvents');
        }
        const list = ctx.upcomingEvents
          .slice(0, 5)
          .map(function (ev) { return '• ' + ev.title + ' — ' + formatShortDate(ev.date) + ' ' + formatTime12(ev.time); })
          .join('\n');
        return '[' + t('aiModeDemo') + ']\n' + t('upcomingEventsTitle') + ':\n' + list;
      }

      // Default: Plan My Day using real Nagpur Panchang + user's events
      const p = ctx.nagpurPanchang;
      const dayEvents = getEventsForDate(ctx.selectedISO);
      const evSummary =
        dayEvents.length > 0
          ? dayEvents.map(function (e) { return e.title + ' (' + formatTime12(e.time) + ')'; }).join(', ')
          : t('noEventsSelectedDate');

      if (lang === 'hi') {
        return (
          '[' + t('aiModeDemo') + ']\n' +
          formatDisplayDate(ctx.selectedISO) + ' की दिनचर्या सुझाव:\n' +
          '• प्रातः सूर्योदय (' + (p ? p.sunrise : '') + ') के बाद मुख्य कार्य आरंभ करें।\n' +
          '• शुभ अभिजीत मुहूर्त: ' + (p ? p.abhijitMuhurat : '') + ' — महत्वपूर्ण निर्णयों के लिए उत्तम।\n' +
          '• राहु काल (' + (p ? p.rahuKaal : '') + ') में बड़े नए कार्य टालें।\n' +
          '• आपके कार्यक्रम: ' + evSummary
        );
      }
      if (lang === 'mr') {
        return (
          '[' + t('aiModeDemo') + ']\n' +
          formatDisplayDate(ctx.selectedISO) + ' साठी दिवसाचे नियोजन:\n' +
          '• सूर्योदयानंतर (' + (p ? p.sunrise : '') + ') महत्त्वाच्या कामांना सुरुवात करा.\n' +
          '• शुभ अभिजीत मुहूर्त: ' + (p ? p.abhijitMuhurat : '') + ' — महत्त्वाच्या कामांसाठी उत्तम वेळ.\n' +
          '• राहू काळ (' + (p ? p.rahuKaal : '') + ') दरम्यान नवीन शुभारंभ टाळा.\n' +
          '• तुमचे कार्यक्रम: ' + evSummary
        );
      }

      return (
        '[' + t('aiModeDemo') + ']\n' +
        'Suggested Day Plan for ' + formatDisplayDate(ctx.selectedISO) + ':\n' +
        '• Morning start after Nagpur Sunrise (' + (p ? p.sunrise : '') + ').\n' +
        '• Schedule key tasks during Abhijit Muhurat (' + (p ? p.abhijitMuhurat : '') + ').\n' +
        '• Keep Rahu Kaal (' + (p ? p.rahuKaal : '') + ') for routine work.\n' +
        '• Your saved events: ' + evSummary
      );
    }

    async function handleAIUserQuery(rawText) {
      const query = (rawText || '').trim();
      if (!query) return;

      appendAIMessage('user', query);
      const thinkingBubble = appendAIMessage('bot', t('aiThinking'));
      const context = buildVerifiedCalendarContext();
      const localDraft = ReminderUtils.parseNaturalEventRequest(query, state.todayISO);

      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: query,
            context: context
          })
        });

        const payload = await res.json();
        if (res.ok && payload && payload.configured && payload.reply) {
          state.aiLiveAvailable = true;
          updateAIModeLabel();
          thinkingBubble.remove();
          appendAIMessage('bot', payload.reply, payload.eventDraft || localDraft);
          return;
        }

        // Backend reachable but Gemini API key missing or service unavailable -> clearly labeled Demo Mode
        state.aiLiveAvailable = false;
        updateAIModeLabel();
        thinkingBubble.remove();
        appendAIMessage('bot', buildOfflineDemoReply(query, context, localDraft), localDraft);
      } catch (_err) {
        // Standalone frontend mode (no Node server running) -> transparent Demo Mode
        state.aiLiveAvailable = false;
        updateAIModeLabel();
        thinkingBubble.remove();
        appendAIMessage('bot', buildOfflineDemoReply(query, context, localDraft), localDraft);
      }
    }

    /* ------------------------------------------------------------------------
     * Master State Sync & Selection
     * ------------------------------------------------------------------------ */
    function selectDate(isoStr) {
      const parsed = CalendarUtils.parseISODate(isoStr);
      if (!parsed) return;
      state.selectedISO = isoStr;
      state.viewYear = parsed.getFullYear();
      state.viewMonth = parsed.getMonth();
      state.historyCardLang = state.lang;
      renderAll();
    }

    function renderAll() {
      applyStaticTranslations();
      renderHeroHeader();
      renderCalendar();
      renderSidebarPanchang();
      renderDashboardFestivalCard();
      renderDashboardHistoryCard();
      renderSidebarEvents();
      renderNotificationPanel();

      if (state.activeView === 'festivals') renderFestivalsView();
      if (state.activeView === 'panchang') renderDetailedPanchangView();
      if (state.activeView === 'history') renderHistoryView();
      if (state.activeView === 'events') renderEventsView();
    }

    /* ------------------------------------------------------------------------
     * Wire All Event Listeners (Once Only — Zero Duplicate Listeners)
     * ------------------------------------------------------------------------ */
    // Navigation buttons
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        switchView(el.getAttribute('data-nav'));
      });
    });

    // Language switcher
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextLang = btn.getAttribute('data-lang');
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        state.historyCardLang = nextLang;
        StorageManager.saveLanguage(nextLang);
        renderAll();
        showToast(t('toastLangChanged'));
      });
    });

    // Mobile hamburger menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
    if (mobileMenuBtn && mobileMenuDrawer) {
      mobileMenuBtn.addEventListener('click', function () {
        const isOpening = mobileMenuDrawer.hidden;
        mobileMenuDrawer.hidden = !isOpening;
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpening));
      });
    }

    // Mobile collapsible Panchang sidebar
    const mobilePanchangBtn = document.getElementById('mobile-panchang-toggle');
    const panchangBody = document.getElementById('sidebar-panchang-body');
    if (mobilePanchangBtn && panchangBody) {
      mobilePanchangBtn.addEventListener('click', function () {
        const isOpen = !panchangBody.hidden;
        panchangBody.hidden = isOpen;
        mobilePanchangBtn.setAttribute('aria-expanded', String(!isOpen));
      });
    }

    // Calendar navigation controls
    document.getElementById('cal-prev-btn').addEventListener('click', function () {
      if (state.viewMonth === 0) {
        state.viewMonth = 11;
        state.viewYear -= 1;
      } else {
        state.viewMonth -= 1;
      }
      renderCalendar();
    });

    document.getElementById('cal-next-btn').addEventListener('click', function () {
      if (state.viewMonth === 11) {
        state.viewMonth = 0;
        state.viewYear += 1;
      } else {
        state.viewMonth += 1;
      }
      renderCalendar();
    });

    document.getElementById('cal-month-select').addEventListener('change', function (e) {
      state.viewMonth = Number(e.target.value);
      renderCalendar();
    });

    document.getElementById('cal-year-select').addEventListener('change', function (e) {
      state.viewYear = Number(e.target.value);
      renderCalendar();
    });

    function jumpToToday() {
      const freshToday = CalendarUtils.dateToISO(new Date());
      state.todayISO = freshToday;
      selectDate(freshToday);
    }

    document.getElementById('hero-today-btn').addEventListener('click', jumpToToday);
    document.getElementById('cal-today-btn').addEventListener('click', jumpToToday);
    document.getElementById('panchang-today-btn').addEventListener('click', jumpToToday);

    // Detailed Panchang date picker & prev/next day controls
    document.getElementById('panchang-date-input').addEventListener('change', function (e) {
      if (CalendarUtils.parseISODate(e.target.value)) {
        selectDate(e.target.value);
      }
    });
    document.getElementById('panchang-prev-day-btn').addEventListener('click', function () {
      selectDate(CalendarUtils.addDaysISO(state.selectedISO, -1));
    });
    document.getElementById('panchang-next-day-btn').addEventListener('click', function () {
      selectDate(CalendarUtils.addDaysISO(state.selectedISO, 1));
    });

    // Festival Explorer filters
    document.getElementById('festival-search-input').addEventListener('input', function (e) {
      state.festivalSearch = e.target.value;
      renderFestivalsView();
    });
    document.getElementById('festival-year-select').addEventListener('change', function (e) {
      state.festivalYear = Number(e.target.value);
      renderFestivalsView();
    });

    // History Explorer filters
    document.getElementById('history-search-input').addEventListener('input', function (e) {
      state.historySearch = e.target.value;
      renderHistoryView();
    });
    document.getElementById('history-date-input').addEventListener('change', function (e) {
      if (CalendarUtils.parseISODate(e.target.value)) {
        selectDate(e.target.value);
      }
    });

    // My Events search & Clear All
    document.getElementById('events-search-input').addEventListener('input', function (e) {
      state.eventsSearch = e.target.value;
      renderEventsView();
    });
    document.getElementById('clear-all-events-btn').addEventListener('click', function () {
      if (state.events.length === 0) return;
      openConfirmModal(t('clearAllConfirmTitle'), t('clearAllConfirmDesc'), t('confirmClearAll'), function () {
        state.events = [];
        StorageManager.clearEvents();
        renderAll();
        showToast(t('toastEventsCleared'));
      });
    });

    // Add Event Modal triggers
    document.getElementById('hero-add-event-btn').addEventListener('click', function () { openEventModal(null); });
    document.getElementById('sidebar-add-event-btn').addEventListener('click', function () { openEventModal(null); });
    document.getElementById('events-page-add-btn').addEventListener('click', function () { openEventModal(null); });
    document.getElementById('close-event-modal-btn').addEventListener('click', function () { eventModal.close(); });
    document.getElementById('cancel-event-modal-btn').addEventListener('click', function () { eventModal.close(); });

    // Event Form Submission & Validation
    document.getElementById('event-form').addEventListener('submit', function (e) {
      e.preventDefault();
      clearFormErrors();

      const id = document.getElementById('event-id-input').value.trim();
      const formData = {
        title: document.getElementById('event-title-input').value.trim(),
        date: document.getElementById('event-date-input').value.trim(),
        time: document.getElementById('event-time-input').value.trim(),
        category: document.getElementById('event-category-input').value,
        reminder: document.getElementById('event-reminder-input').value,
        description: document.getElementById('event-desc-input').value.trim()
      };

      const check = ReminderUtils.validateEventInput(formData);
      if (!check.valid) {
        if (check.errors.title) {
          const el = document.getElementById('err-event-title');
          el.textContent = t(check.errors.title);
          el.hidden = false;
        }
        if (check.errors.date) {
          const el = document.getElementById('err-event-date');
          el.textContent = t(check.errors.date);
          el.hidden = false;
        }
        if (check.errors.time) {
          const el = document.getElementById('err-event-time');
          el.textContent = t(check.errors.time);
          el.hidden = false;
        }
        return;
      }

      if (id) {
        state.events = state.events.map(function (ev) {
          return ev.id === id ? Object.assign({ id: id }, formData) : ev;
        });
        StorageManager.saveEvents(state.events);
        eventModal.close();
        selectDate(formData.date);
        showToast(t('toastEventUpdated'));
      } else {
        const newEvent = Object.assign({ id: 'ev-' + Date.now() }, formData);
        state.events.push(newEvent);
        StorageManager.saveEvents(state.events);
        eventModal.close();
        selectDate(formData.date);
        showToast(t('toastEventAdded'));
      }
      checkUpcomingReminders();
    });

    // Confirmation Modal Buttons
    document.getElementById('confirm-cancel-btn').addEventListener('click', function () {
      state.confirmAction = null;
      confirmModal.close();
    });
    document.getElementById('confirm-ok-btn').addEventListener('click', function () {
      const fn = state.confirmAction;
      state.confirmAction = null;
      confirmModal.close();
      if (typeof fn === 'function') fn();
    });

    // Story Modal Buttons
    document.getElementById('close-story-modal-btn').addEventListener('click', function () { storyModal.close(); });
    document.getElementById('story-modal-done-btn').addEventListener('click', function () { storyModal.close(); });

    // Notification Panel & Browser Notification API
    const notifToggleBtn = document.getElementById('notif-toggle-btn');
    const notifPanel = document.getElementById('notif-panel');
    notifToggleBtn.addEventListener('click', function () {
      const opening = notifPanel.hidden;
      notifPanel.hidden = !opening;
      notifToggleBtn.setAttribute('aria-expanded', String(opening));
      if (opening) renderNotificationPanel();
    });

    document.getElementById('notif-close-btn').addEventListener('click', function () {
      notifPanel.hidden = true;
      notifToggleBtn.setAttribute('aria-expanded', 'false');
    });

    document.getElementById('enable-notif-btn').addEventListener('click', function () {
      if (typeof Notification === 'undefined') {
        renderNotificationPanel();
        return;
      }
      Notification.requestPermission().then(function (permission) {
        renderNotificationPanel();
        if (permission === 'granted') {
          showToast(t('toastNotifEnabled'));
          checkUpcomingReminders();
        } else {
          showToast(t('toastNotifDenied'));
        }
      });
    });

    document.getElementById('pref-event-alerts').addEventListener('change', function (e) {
      state.prefs.eventAlerts = e.target.checked;
      StorageManager.savePreferences(state.prefs);
      renderNotificationPanel();
    });

    document.getElementById('pref-festival-alerts').addEventListener('change', function (e) {
      state.prefs.festivalAlerts = e.target.checked;
      StorageManager.savePreferences(state.prefs);
      renderNotificationPanel();
    });

    // Close notification popover on outside click or Escape key
    document.addEventListener('click', function (e) {
      if (!notifPanel.hidden && !notifPanel.contains(e.target) && !notifToggleBtn.contains(e.target)) {
        notifPanel.hidden = true;
        notifToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !notifPanel.hidden) {
        notifPanel.hidden = true;
        notifToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // AI Assistant Drawer
    function openAIDrawer() {
      const box = document.getElementById('ai-messages');
      if (box && box.children.length === 0) {
        appendAIMessage('bot', t('aiWelcome'));
      }
      renderAIPromptChips();
      updateAIModeLabel();
      if (aiDrawer && typeof aiDrawer.showModal === 'function') {
        aiDrawer.showModal();
        document.getElementById('ai-chat-input').focus();
      }
    }

    document.getElementById('header-ai-btn').addEventListener('click', openAIDrawer);
    document.getElementById('floating-ai-btn').addEventListener('click', openAIDrawer);
    document.getElementById('close-ai-drawer-btn').addEventListener('click', function () { aiDrawer.close(); });

    document.getElementById('ai-chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('ai-chat-input');
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      handleAIUserQuery(val);
    });

    // Initial render & reminder check loop (checks every 30 seconds while tab is open)
    renderAll();
    checkUpcomingReminders();
    setInterval(checkUpcomingReminders, 30000);
  }

  // Boot automatically in browser; export pure modules for Node.js unit testing
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }

  const CalendarCore = {
    CalendarUtils: CalendarUtils,
    PanchangEngine: PanchangEngine,
    StorageManager: StorageManager,
    ReminderUtils: ReminderUtils
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CalendarCore;
  }
  if (global) {
    global.CalendarCore = CalendarCore;
  }
})(typeof window !== 'undefined' ? window : globalThis);
