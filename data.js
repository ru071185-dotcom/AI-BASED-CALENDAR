/**
 * ============================================================================
 * AI BASED CALENDAR — DATA & TRANSLATION REPOSITORY (data.js)
 * ============================================================================
 * Contains:
 *   1. Multilingual UI translations (English, Hindi, Marathi)
 *   2. Localized Panchang terminology (Tithi, Nakshatra, Yoga, Karana, Masa)
 *   3. Verified year-specific Indian Festival records (2025–2028)
 *   4. Predefined "On This Day – आज के दिन" Historical Stories Archive
 *   5. Default sample personal events (used only on first visit)
 *
 * All data in this file is structured cleanly in plain JavaScript objects so
 * students can easily read, update, and explain it during a project viva.
 * ============================================================================
 */

(function (global) {
  'use strict';

  /* --------------------------------------------------------------------------
   * 1. IMAGE ASSET PATHS (Local high-resolution assets with graceful fallback)
   * -------------------------------------------------------------------------- */
  const IMAGES = {
    diwali: '/src/assets/images/festival_diwali_1796620413965.jpg',
    holi: '/src/assets/images/festival_holi_1796620413691.jpg',
    ganesh: '/src/assets/images/festival_ganesh_1796620413949.jpg',
    sankranti: '/src/assets/images/festival_sankranti_1796620415428.jpg',
    dussehra: '/src/assets/images/festival_dussehra_1796620415764.jpg',
    astronomy: '/src/assets/images/history_astronomy_1796620417673.jpg'
  };

  /* --------------------------------------------------------------------------
   * 2. MULTILINGUAL TRANSLATIONS (English, Hindi, Marathi)
   * -------------------------------------------------------------------------- */
  const TRANSLATIONS = {
    en: {
      appName: 'AI Based Calendar',
      appTagline: 'Indian Panchang & Smart Calendar',
      navCalendar: 'Calendar',
      navFestivals: 'Festivals',
      navPanchang: 'Panchang',
      navHistory: 'History',
      navEvents: 'My Events',
      navAI: 'AI Assistant',
      today: 'Today',
      addEvent: 'Add Event',
      settings: 'Settings',
      close: 'Close',
      cancel: 'Cancel',
      saveEvent: 'Save Event',
      updateEvent: 'Update Event',
      delete: 'Delete',
      edit: 'Edit',
      readMore: 'Read More',
      viewDetails: 'View Details',
      viewDetailedPanchang: 'View Detailed Panchang',
      jumpToDate: 'View on Calendar',
      culturalGreeting: "Today's Panchang, auspicious timings, and daily cultural highlights",
      selectedDateGreeting: 'Selected date Panchang, festivals, history, and personal schedule',
      locationShort: 'Nagpur, Maharashtra',
      locationFull: 'Nagpur, Maharashtra, India (21.1458° N, 79.0882° E • IST)',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      selectMonth: 'Select month',
      selectYear: 'Select year',
      legendSelected: 'Selected Date',
      legendToday: 'Today',
      legendFestival: 'Festival / Vrat',
      legendEvent: 'Personal Event',
      selectedPrefix: 'Selected',
      dailyPanchang: 'Daily Panchang',
      nagpurPanchangTitle: 'Nagpur Panchang',
      panchangElementsHeading: 'Five Limbs of Panchang',
      panchangLoading: 'Calculating Nagpur Panchang...',
      panchangUnavailable: 'Panchang calculation engine is temporarily unavailable. Please verify the astronomical module.',
      panchangNote: 'Calculated astronomically for Nagpur (21.1458°N, 79.0882°E, Asia/Kolkata IST) using Lahiri Ayanamsa.',
      tithi: 'Tithi',
      nakshatra: 'Nakshatra',
      yoga: 'Yoga',
      karana: 'Karana',
      vara: 'Vara (Weekday)',
      paksha: 'Paksha',
      masa: 'Hindu Month (Masa)',
      samvat: 'Vikram Samvat',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      moonrise: 'Moonrise',
      moonset: 'Moonset',
      dayLength: 'Day Length',
      untilLabel: 'Until',
      noRiseSet: 'None today',
      solarLunarTitle: 'Solar & Lunar Timings (Nagpur IST)',
      muhuratTitle: 'Auspicious & Inauspicious Windows',
      shubhLabel: 'Auspicious',
      ashubhLabel: 'Avoid',
      cautionLabel: 'Caution',
      abhijitMuhurat: 'Abhijit Muhurat',
      brahmaMuhurat: 'Brahma Muhurat',
      rahuKaal: 'Rahu Kaal',
      yamaganda: 'Yamaganda',
      gulikaKaal: 'Gulika Kaal',
      festivalCardHeading: 'Festival Information',
      festivalTodayBadge: 'Festival on Selected Date',
      upcomingFestivalBadge: 'Upcoming Festival',
      noFestivalTitle: 'No Major Festival on This Date',
      noFestivalDesc: 'There is no major Hindu festival recorded in our verified dataset for this date.',
      nextFestivalLabel: 'Next verified festival',
      exploreFestivals: 'Explore All Festivals',
      festivalExplorerTitle: 'Festival Explorer',
      festivalExplorerSub: 'Verified year-specific Indian festivals with lunar Tithi details and cultural significance.',
      searchFestivalsPlaceholder: 'Search Diwali, Holi, Sankranti...',
      allMonths: 'All Months',
      upcomingTimelineTitle: 'Upcoming Festivals',
      noFestivalsMatch: 'No festivals match your search or filter.',
      festivalYearUnavailableTitle: 'Verified Festival Dates Unavailable',
      festivalYearUnavailableDesc: 'Hindu festival dates shift every year with the lunar calendar. Verified records are currently available for 2025–2028; dates for other years are not invented.',
      significanceLabel: 'Cultural Significance',
      onThisDayTitle: 'On This Day – आज के दिन',
      archiveBadge: 'Predefined Historical Archive',
      exploreHistory: 'Explore History',
      historyExplorerTitle: 'History Explorer',
      historyExplorerSub: 'Curated historical events, personalities, national observances, and Indian cultural milestones.',
      searchHistoryPlaceholder: 'Search historical events or personalities...',
      allCategories: 'All',
      catIndianHistory: 'Indian History',
      catPersonality: 'Personalities & Birthdays',
      catObservance: 'Observances',
      catCulture: 'Cultural Milestones',
      noHistoryMatch: 'No historical records match your filter.',
      monthlyChronicleNote: 'Monthly Indian Heritage Spotlight (Predefined Archive)',
      personalEventsTitle: 'Personal Events',
      personalEventsSub: 'Saved locally in your browser',
      myEventsTitle: 'My Events & Schedule',
      myEventsSub: 'Create, edit, and manage personal reminders stored safely in Browser Local Storage.',
      eventsOnSelectedDate: 'Events on Selected Date',
      upcomingEventsTitle: 'Upcoming Events',
      allEventsTitle: 'All Saved Events',
      noEventsSelectedDate: 'No personal events scheduled for this date.',
      noUpcomingEvents: 'No upcoming personal events yet. Add one to get started.',
      clearAllEvents: 'Clear All Events',
      clearAllConfirmTitle: 'Clear All Personal Events?',
      clearAllConfirmDesc: 'This will permanently delete all saved personal events from this browser. This action cannot be undone.',
      deleteEventConfirmTitle: 'Delete Event?',
      deleteEventConfirmDesc: 'Are you sure you want to remove this event from your calendar?',
      confirmDelete: 'Yes, Delete',
      confirmClearAll: 'Yes, Clear All',
      localStorageNote: 'Note: Personal events, language choice, and reminder settings are saved in this browser’s Local Storage and do not sync automatically across devices.',
      addEventModalTitle: 'Add Personal Event',
      editEventModalTitle: 'Edit Personal Event',
      addEventModalSub: 'Schedule a reminder on your calendar.',
      fieldTitle: 'Event Title',
      fieldDate: 'Event Date',
      fieldTime: 'Event Time',
      fieldCategory: 'Category',
      fieldReminder: 'Reminder',
      fieldDescription: 'Description',
      placeholderTitle: 'e.g., Family Puja or Project Review',
      placeholderDescription: 'Optional notes, venue, or checklist...',
      errTitleRequired: 'Please enter an event title.',
      errDateRequired: 'Please select a valid event date.',
      errTimeRequired: 'Please enter a valid event time (HH:MM).',
      catPersonal: 'Personal',
      catEducation: 'Education',
      catWork: 'Work',
      catFamily: 'Family',
      catImportant: 'Important',
      remAtTime: 'At event time',
      rem10m: '10 minutes before',
      rem30m: '30 minutes before',
      rem1h: '1 hour before',
      rem1d: '1 day before',
      notifPanelTitle: 'Notifications & Reminders',
      enableNotifications: 'Enable Notifications',
      notifStatusGranted: 'Browser Notifications: Enabled',
      notifStatusDefault: 'Browser Notifications: Not enabled yet',
      notifStatusDenied: 'Browser Notifications: Blocked in browser settings',
      notifStatusUnsupported: 'Browser Notifications: Not supported in this browser',
      notifFestivalToggle: 'Show festival reminders in panel',
      notifEventToggle: 'Trigger browser alerts for upcoming events',
      notifBrowserLimitation: 'Browser notifications work while this app tab is open. Background delivery when closed requires a service worker and push server.',
      notifTodaysEvents: "Today's Events",
      notifUpcomingReminders: 'Upcoming Personal Reminders',
      notifFestivalReminders: 'Upcoming Festival Reminders',
      notifEmpty: 'You are all caught up. No immediate alerts.',
      aiTitle: 'AI Calendar Assistant',
      aiSub: 'Panchang, Festivals & Schedule Companion',
      aiModeLive: 'Gemini Live Mode',
      aiModeDemo: 'Offline Demo Mode (Local Data)',
      aiWelcome: 'Namaste! Ask me about today’s Nagpur Panchang, upcoming festivals, historical milestones, or ask me to plan your day and add an event.',
      aiSuggestedLabel: 'Suggested Prompts',
      aiPlaceholder: 'Ask about Panchang, festivals, or add an event...',
      aiSend: 'Send',
      aiThinking: 'Consulting your calendar...',
      aiCreateEventAction: 'Open & Save This Event',
      aiEventDraftReady: 'I prepared an event draft for you:',
      aiPrompts: [
        "What is today's Panchang?",
        'Plan my day.',
        'Add a meeting tomorrow at 3 PM.',
        "Tell me about today's historical events.",
        'When is the next festival?',
        'Show my upcoming events.'
      ],
      toastEventAdded: 'Personal event saved successfully.',
      toastEventUpdated: 'Personal event updated.',
      toastEventDeleted: 'Personal event removed.',
      toastEventsCleared: 'All personal events cleared.',
      toastNotifEnabled: 'Browser notifications enabled.',
      toastNotifDenied: 'Notification permission was declined.',
      toastLangChanged: 'Language switched to English.',
      daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      monthsFull: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ],
      monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      menuTitle: 'More Sections',
      prevDay: 'Previous Day',
      nextDay: 'Next Day',
      searchEventsPlaceholder: 'Search saved events...'
    },

    hi: {
      appName: 'एआई आधारित कैलेंडर',
      appTagline: 'भारतीय पंचांग एवं स्मार्ट कैलेंडर',
      navCalendar: 'कैलेंडर',
      navFestivals: 'त्योहार',
      navPanchang: 'पंचांग',
      navHistory: 'इतिहास',
      navEvents: 'कार्यक्रम',
      navAI: 'एआई सहायक',
      today: 'आज',
      addEvent: 'कार्यक्रम जोड़ें',
      settings: 'सेटिंग्स',
      close: 'बंद करें',
      cancel: 'रद्द करें',
      saveEvent: 'कार्यक्रम सहेजें',
      updateEvent: 'कार्यक्रम अपडेट करें',
      delete: 'हटाएं',
      edit: 'संपादित करें',
      readMore: 'और पढ़ें',
      viewDetails: 'विवरण देखें',
      viewDetailedPanchang: 'विस्तृत पंचांग देखें',
      jumpToDate: 'कैलेंडर में देखें',
      culturalGreeting: 'आज का पंचांग और दिन की विशेष जानकारी — शुभ दिन की मंगलकामनाएँ',
      selectedDateGreeting: 'चयनित तिथि का पंचांग, त्योहार, इतिहास और आपके कार्यक्रम',
      locationShort: 'नागपुर, महाराष्ट्र',
      locationFull: 'नागपुर, महाराष्ट्र, भारत (21.1458° उ., 79.0882° पू. • IST)',
      prevMonth: 'पिछला महीना',
      nextMonth: 'अगला महीना',
      selectMonth: 'महीना चुनें',
      selectYear: 'वर्ष चुनें',
      legendSelected: 'चयनित तिथि',
      legendToday: 'आज',
      legendFestival: 'त्योहार / व्रत',
      legendEvent: 'निजी कार्यक्रम',
      selectedPrefix: 'चयनित',
      dailyPanchang: 'दैनिक पंचांग',
      nagpurPanchangTitle: 'नागपुर पंचांग',
      panchangElementsHeading: 'पंचांग के पाँच अंग',
      panchangLoading: 'नागपुर पंचांग की गणना हो रही है...',
      panchangUnavailable: 'पंचांग गणना इंजन अस्थायी रूप से अनुपलब्ध है। कृपया खगोलीय मॉड्यूल जाँचें।',
      panchangNote: 'नागपुर (21.1458° उ., 79.0882° पू., IST) और लाहिड़ी अयनांश के आधार पर खगोलीय गणना।',
      tithi: 'तिथि',
      nakshatra: 'नक्षत्र',
      yoga: 'योग',
      karana: 'करण',
      vara: 'वार',
      paksha: 'पक्ष',
      masa: 'हिंदू मास',
      samvat: 'विक्रम संवत',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      moonrise: 'चंद्रोदय',
      moonset: 'चंद्रास्त',
      dayLength: 'दिनमान',
      untilLabel: 'तक',
      noRiseSet: 'आज नहीं',
      solarLunarTitle: 'सूर्य एवं चंद्र समय (नागपुर IST)',
      muhuratTitle: 'शुभ एवं अशुभ मुहूर्त',
      shubhLabel: 'शुभ',
      ashubhLabel: 'वर्जित',
      cautionLabel: 'सावधानी',
      abhijitMuhurat: 'अभिजीत मुहूर्त',
      brahmaMuhurat: 'ब्रह्म मुहूर्त',
      rahuKaal: 'राहु काल',
      yamaganda: 'यमगंड',
      gulikaKaal: 'गुलिक काल',
      festivalCardHeading: 'त्योहार जानकारी',
      festivalTodayBadge: 'चयनित तिथि का त्योहार',
      upcomingFestivalBadge: 'आगामी त्योहार',
      noFestivalTitle: 'इस तिथि पर कोई प्रमुख त्योहार नहीं',
      noFestivalDesc: 'हमारे सत्यापित डेटासेट में इस तिथि के लिए कोई प्रमुख त्योहार दर्ज नहीं है।',
      nextFestivalLabel: 'अगला सत्यापित त्योहार',
      exploreFestivals: 'सभी त्योहार देखें',
      festivalExplorerTitle: 'त्योहार दर्शिका',
      festivalExplorerSub: 'सत्यापित वर्ष-विशेष भारतीय त्योहार, तिथि विवरण और सांस्कृतिक महत्व।',
      searchFestivalsPlaceholder: 'दीपावली, होली, संक्रांति खोजें...',
      allMonths: 'सभी महीने',
      upcomingTimelineTitle: 'आगामी त्योहार',
      noFestivalsMatch: 'आपकी खोज से कोई त्योहार मेल नहीं खाता।',
      festivalYearUnavailableTitle: 'इस वर्ष की सत्यापित त्योहार तिथियाँ उपलब्ध नहीं',
      festivalYearUnavailableDesc: 'चंद्र कैलेंडर के अनुसार हिंदू त्योहारों की तिथियाँ हर वर्ष बदलती हैं। वर्तमान में 2025–2028 के लिए सत्यापित डेटा उपलब्ध है।',
      significanceLabel: 'सांस्कृतिक महत्व',
      onThisDayTitle: 'आज के दिन – On This Day',
      archiveBadge: 'पूर्व-निर्धारित ऐतिहासिक संग्रह',
      exploreHistory: 'इतिहास देखें',
      historyExplorerTitle: 'ऐतिहासिक संग्रह',
      historyExplorerSub: 'प्रमुख ऐतिहासिक घटनाएँ, प्रसिद्ध व्यक्तित्व, राष्ट्रीय दिवस और भारतीय सांस्कृतिक उपलब्धियाँ।',
      searchHistoryPlaceholder: 'ऐतिहासिक घटना या व्यक्तित्व खोजें...',
      allCategories: 'सभी',
      catIndianHistory: 'भारतीय इतिहास',
      catPersonality: 'प्रसिद्ध व्यक्तित्व एवं जयंती',
      catObservance: 'राष्ट्रीय / अंतर्राष्ट्रीय दिवस',
      catCulture: 'सांस्कृतिक धरोहर',
      noHistoryMatch: 'इस फ़िल्टर से कोई ऐतिहासिक रिकॉर्ड नहीं मिला।',
      monthlyChronicleNote: 'मासिक भारतीय धरोहर झलक (पूर्व-निर्धारित संग्रह)',
      personalEventsTitle: 'निजी कार्यक्रम',
      personalEventsSub: 'आपके ब्राउज़र में सुरक्षित',
      myEventsTitle: 'मेरे कार्यक्रम एवं समय-सारणी',
      myEventsSub: 'ब्राउज़र लोकल स्टोरेज में सुरक्षित अपने कार्यक्रम जोड़ें, संपादित करें और प्रबंधित करें।',
      eventsOnSelectedDate: 'चयनित तिथि के कार्यक्रम',
      upcomingEventsTitle: 'आगामी कार्यक्रम',
      allEventsTitle: 'सभी सहेजे गए कार्यक्रम',
      noEventsSelectedDate: 'इस तिथि के लिए कोई निजी कार्यक्रम नहीं है।',
      noUpcomingEvents: 'अभी कोई आगामी कार्यक्रम नहीं है। नया कार्यक्रम जोड़ें।',
      clearAllEvents: 'सभी कार्यक्रम हटाएं',
      clearAllConfirmTitle: 'सभी निजी कार्यक्रम हटाएं?',
      clearAllConfirmDesc: 'इससे इस ब्राउज़र में सहेजे गए सभी कार्यक्रम स्थायी रूप से हट जाएंगे।',
      deleteEventConfirmTitle: 'कार्यक्रम हटाएं?',
      deleteEventConfirmDesc: 'क्या आप वाकई इस कार्यक्रम को हटाना चाहते हैं?',
      confirmDelete: 'हाँ, हटाएं',
      confirmClearAll: 'हाँ, सभी हटाएं',
      localStorageNote: 'नोट: निजी कार्यक्रम, भाषा और सूचना सेटिंग्स केवल इसी ब्राउज़र के Local Storage में सहेजी जाती हैं और अन्य डिवाइस पर सिंक नहीं होतीं।',
      addEventModalTitle: 'नया कार्यक्रम जोड़ें',
      editEventModalTitle: 'कार्यक्रम संपादित करें',
      addEventModalSub: 'अपने कैलेंडर पर रिमाइंडर सेट करें।',
      fieldTitle: 'कार्यक्रम का शीर्षक',
      fieldDate: 'तिथि',
      fieldTime: 'समय',
      fieldCategory: 'श्रेणी',
      fieldReminder: 'रिमाइंडर',
      fieldDescription: 'विवरण',
      placeholderTitle: 'जैसे: पारिवारिक पूजा या प्रोजेक्ट मीटिंग',
      placeholderDescription: 'वैकल्पिक नोट्स या स्थान...',
      errTitleRequired: 'कृपया कार्यक्रम का शीर्षक दर्ज करें।',
      errDateRequired: 'कृपया सही तिथि चुनें।',
      errTimeRequired: 'कृपया सही समय (HH:MM) दर्ज करें।',
      catPersonal: 'निजी',
      catEducation: 'शिक्षा',
      catWork: 'कार्य',
      catFamily: 'परिवार',
      catImportant: 'महत्वपूर्ण',
      remAtTime: 'कार्यक्रम के समय',
      rem10m: '10 मिनट पहले',
      rem30m: '30 मिनट पहले',
      rem1h: '1 घंटा पहले',
      rem1d: '1 दिन पहले',
      notifPanelTitle: 'सूचनाएँ एवं रिमाइंडर',
      enableNotifications: 'सूचनाएँ चालू करें',
      notifStatusGranted: 'ब्राउज़र सूचनाएँ: चालू',
      notifStatusDefault: 'ब्राउज़र सूचनाएँ: अभी चालू नहीं',
      notifStatusDenied: 'ब्राउज़र सूचनाएँ: ब्राउज़र सेटिंग में अवरुद्ध',
      notifStatusUnsupported: 'इस ब्राउज़र में सूचनाएँ समर्थित नहीं हैं',
      notifFestivalToggle: 'पैनल में त्योहार रिमाइंडर दिखाएं',
      notifEventToggle: 'आगामी कार्यक्रमों के लिए ब्राउज़र अलर्ट भेजें',
      notifBrowserLimitation: 'ब्राउज़र सूचनाएँ तब काम करती हैं जब यह ऐप खुला रहता है। ऐप बंद होने पर बैकग्राउंड सूचना के लिए सर्विस वर्कर की आवश्यकता होती है।',
      notifTodaysEvents: 'आज के कार्यक्रम',
      notifUpcomingReminders: 'आगामी निजी रिमाइंडर',
      notifFestivalReminders: 'आगामी त्योहार रिमाइंडर',
      notifEmpty: 'कोई तात्कालिक अलर्ट नहीं है।',
      aiTitle: 'एआई कैलेंडर सहायक',
      aiSub: 'पंचांग, त्योहार एवं दिनचर्या मार्गदर्शक',
      aiModeLive: 'जेमिनी लाइव मोड',
      aiModeDemo: 'ऑफ़लाइन डेमो मोड (स्थानीय डेटा)',
      aiWelcome: 'नमस्ते! मुझसे आज के नागपुर पंचांग, आगामी त्योहारों, ऐतिहासिक घटनाओं के बारे में पूछें या नया कार्यक्रम जुड़वाएं।',
      aiSuggestedLabel: 'सुझाए गए प्रश्न',
      aiPlaceholder: 'पंचांग, त्योहार या कार्यक्रम के बारे में पूछें...',
      aiSend: 'भेजें',
      aiThinking: 'जानकारी तैयार हो रही है...',
      aiCreateEventAction: 'यह कार्यक्रम सहेजें',
      aiEventDraftReady: 'मैंने आपके लिए कार्यक्रम का प्रारूप तैयार किया है:',
      aiPrompts: [
        'आज का पंचांग क्या है?',
        'मेरा दिन प्लान करें।',
        'कल दोपहर 3 बजे मीटिंग जोड़ें।',
        'आज की ऐतिहासिक घटनाएँ बताएं।',
        'अगला त्योहार कब है?',
        'मेरे आगामी कार्यक्रम दिखाएं।'
      ],
      toastEventAdded: 'निजी कार्यक्रम सहेजा गया।',
      toastEventUpdated: 'कार्यक्रम अपडेट किया गया।',
      toastEventDeleted: 'कार्यक्रम हटाया गया।',
      toastEventsCleared: 'सभी कार्यक्रम हटा दिए गए।',
      toastNotifEnabled: 'ब्राउज़र सूचनाएँ सक्षम की गईं।',
      toastNotifDenied: 'सूचना अनुमति अस्वीकार की गई।',
      toastLangChanged: 'भाषा हिंदी में बदली गई।',
      daysShort: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
      daysFull: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
      monthsFull: [
        'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
        'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
      ],
      monthsShort: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
      menuTitle: 'अन्य अनुभाग',
      prevDay: 'पिछला दिन',
      nextDay: 'अगला दिन',
      searchEventsPlaceholder: 'सहेजे गए कार्यक्रम खोजें...'
    },

    mr: {
      appName: 'एआय आधारित दिनदर्शिका',
      appTagline: 'भारतीय पंचांग व स्मार्ट दिनदर्शिका',
      navCalendar: 'दिनदर्शिका',
      navFestivals: 'सण',
      navPanchang: 'पंचांग',
      navHistory: 'इतिहास',
      navEvents: 'कार्यक्रम',
      navAI: 'एआय सहाय्यक',
      today: 'आज',
      addEvent: 'कार्यक्रम जोडा',
      settings: 'सेटिंग्ज',
      close: 'बंद करा',
      cancel: 'रद्द करा',
      saveEvent: 'कार्यक्रम जतन करा',
      updateEvent: 'कार्यक्रम अद्यतनित करा',
      delete: 'काढून टाका',
      edit: 'संपादित करा',
      readMore: 'अधिक वाचा',
      viewDetails: 'तपशील पहा',
      viewDetailedPanchang: 'सविस्तर पंचांग पहा',
      jumpToDate: 'दिनदर्शिकेत पहा',
      culturalGreeting: 'आजचे पंचांग आणि दिवसाची विशेष माहिती — शुभ दिवसाच्या हार्दिक शुभेच्छा',
      selectedDateGreeting: 'निवडलेल्या तारखेचे पंचांग, सण, इतिहास आणि वैयक्तिक कार्यक्रम',
      locationShort: 'नागपूर, महाराष्ट्र',
      locationFull: 'नागपूर, महाराष्ट्र, भारत (21.1458° उ., 79.0882° पू. • IST)',
      prevMonth: 'मागील महिना',
      nextMonth: 'पुढील महिना',
      selectMonth: 'महिना निवडा',
      selectYear: 'वर्ष निवडा',
      legendSelected: 'निवडलेली तारीख',
      legendToday: 'आज',
      legendFestival: 'सण / व्रत',
      legendEvent: 'वैयक्तिक कार्यक्रम',
      selectedPrefix: 'निवडलेले',
      dailyPanchang: 'दैनिक पंचांग',
      nagpurPanchangTitle: 'नागपूर पंचांग',
      panchangElementsHeading: 'पंचांगाचे पाच अंग',
      panchangLoading: 'नागपूर पंचांगाची गणना होत आहे...',
      panchangUnavailable: 'पंचांग गणना यंत्रणा तात्पुरती अनुपलब्ध आहे. कृपया खगोलशास्त्रीय मॉड्यूल तपासा.',
      panchangNote: 'नागपूर (21.1458° उ., 79.0882° पू., IST) आणि लाहिरी अयनांशावर आधारित खगोलशास्त्रीय गणना.',
      tithi: 'तिथी',
      nakshatra: 'नक्षत्र',
      yoga: 'योग',
      karana: 'करण',
      vara: 'वार',
      paksha: 'पक्ष',
      masa: 'हिंदू महिना',
      samvat: 'विक्रम संवत',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      moonrise: 'चंद्रोदय',
      moonset: 'चंद्रास्त',
      dayLength: 'दिनमान',
      untilLabel: 'पर्यंत',
      noRiseSet: 'आज नाही',
      solarLunarTitle: 'सूर्य व चंद्र वेळा (नागपूर IST)',
      muhuratTitle: 'शुभ व अशुभ वेळा',
      shubhLabel: 'शुभ',
      ashubhLabel: 'टाळावे',
      cautionLabel: 'दक्षता',
      abhijitMuhurat: 'अभिजीत मुहूर्त',
      brahmaMuhurat: 'ब्रह्म मुहूर्त',
      rahuKaal: 'राहू काळ',
      yamaganda: 'यमगंड',
      gulikaKaal: 'गुलिक काळ',
      festivalCardHeading: 'सण व उत्सव माहिती',
      festivalTodayBadge: 'निवडलेल्या तारखेचा सण',
      upcomingFestivalBadge: 'आगामी सण',
      noFestivalTitle: 'या तारखेला प्रमुख सण नाही',
      noFestivalDesc: 'आमच्या प्रमाणित संग्रहात या तारखेसाठी कोणताही प्रमुख सण नोंदवलेला नाही.',
      nextFestivalLabel: 'पुढील प्रमाणित सण',
      exploreFestivals: 'सर्व सण पहा',
      festivalExplorerTitle: 'सण व उत्सव दर्शिका',
      festivalExplorerSub: 'प्रमाणित वर्षनिहाय भारतीय सण, तिथी तपशील आणि सांस्कृतिक महत्त्व.',
      searchFestivalsPlaceholder: 'दिवाळी, होळी, संक्रांत शोधा...',
      allMonths: 'सर्व महिने',
      upcomingTimelineTitle: 'आगामी सण',
      noFestivalsMatch: 'तुमच्या शोधाशी जुळणारे सण आढळले नाहीत.',
      festivalYearUnavailableTitle: 'या वर्षाच्या प्रमाणित सणांच्या तारखा उपलब्ध नाहीत',
      festivalYearUnavailableDesc: 'चांद्र दिनदर्शिकेनुसार हिंदू सणांच्या तारखा दरवर्षी बदलतात. सध्या 2025–2028 साठी प्रमाणित माहिती उपलब्ध आहे.',
      significanceLabel: 'सांस्कृतिक महत्त्व',
      onThisDayTitle: 'आजच्या दिवशी – On This Day',
      archiveBadge: 'पूर्व-संकलित ऐतिहासिक संग्रह',
      exploreHistory: 'इतिहास पहा',
      historyExplorerTitle: 'ऐतिहासिक संग्रह',
      historyExplorerSub: 'महत्त्वाच्या ऐतिहासिक घटना, थोर व्यक्ती, राष्ट्रीय दिन आणि भारतीय सांस्कृतिक वारसा.',
      searchHistoryPlaceholder: 'ऐतिहासिक घटना किंवा व्यक्ती शोधा...',
      allCategories: 'सर्व',
      catIndianHistory: 'भारतीय इतिहास',
      catPersonality: 'थोर व्यक्ती व जयंती',
      catObservance: 'राष्ट्रीय / आंतरराष्ट्रीय दिन',
      catCulture: 'सांस्कृतिक वारसा',
      noHistoryMatch: 'या फिल्टरनुसार कोणतीही ऐतिहासिक नोंद आढळली नाही.',
      monthlyChronicleNote: 'मासिक भारतीय वारसा विशेष (पूर्व-संकलित संग्रह)',
      personalEventsTitle: 'वैयक्तिक कार्यक्रम',
      personalEventsSub: 'तुमच्या ब्राउझरमध्ये जतन केलेले',
      myEventsTitle: 'माझे कार्यक्रम व वेळापत्रक',
      myEventsSub: 'ब्राउझर लोकल स्टोरेजमध्ये जतन केलेले कार्यक्रम जोडा, संपादित करा आणि व्यवस्थापित करा.',
      eventsOnSelectedDate: 'निवडलेल्या तारखेचे कार्यक्रम',
      upcomingEventsTitle: 'आगामी कार्यक्रम',
      allEventsTitle: 'सर्व जतन केलेले कार्यक्रम',
      noEventsSelectedDate: 'या तारखेसाठी कोणताही वैयक्तिक कार्यक्रम नाही.',
      noUpcomingEvents: 'सध्या कोणताही आगामी कार्यक्रम नाही. नवीन कार्यक्रम जोडा.',
      clearAllEvents: 'सर्व कार्यक्रम काढून टाका',
      clearAllConfirmTitle: 'सर्व वैयक्तिक कार्यक्रम काढायचे का?',
      clearAllConfirmDesc: 'यामुळे या ब्राउझरमध्ये जतन केलेले सर्व कार्यक्रम कायमचे हटवले जातील.',
      deleteEventConfirmTitle: 'कार्यक्रम काढायचा का?',
      deleteEventConfirmDesc: 'तुम्हाला हा कार्यक्रम दिनदर्शिकेतून काढायचा आहे का?',
      confirmDelete: 'होय, काढा',
      confirmClearAll: 'होय, सर्व काढा',
      localStorageNote: 'टीप: वैयक्तिक कार्यक्रम, भाषा आणि सूचना सेटिंग्ज केवळ या ब्राउझरच्या Local Storage मध्ये जतन होतात आणि इतर उपकरणांवर आपोआप सिंक होत नाहीत.',
      addEventModalTitle: 'नवीन कार्यक्रम जोडा',
      editEventModalTitle: 'कार्यक्रम संपादित करा',
      addEventModalSub: 'तुमच्या दिनदर्शिकेवर स्मरणपत्र सेट करा.',
      fieldTitle: 'कार्यक्रमाचे शीर्षक',
      fieldDate: 'तारीख',
      fieldTime: 'वेळ',
      fieldCategory: 'प्रकार',
      fieldReminder: 'स्मरणपत्र',
      fieldDescription: 'वर्णन',
      placeholderTitle: 'उदा. घरगुती पूजा किंवा प्रोजेक्ट बैठक',
      placeholderDescription: 'ऐच्छिक नोंदी किंवा ठिकाण...',
      errTitleRequired: 'कृपया कार्यक्रमाचे शीर्षक लिहा.',
      errDateRequired: 'कृपया वैध तारीख निवडा.',
      errTimeRequired: 'कृपया वैध वेळ (HH:MM) प्रविष्ट करा.',
      catPersonal: 'वैयक्तिक',
      catEducation: 'शिक्षण',
      catWork: 'काम',
      catFamily: 'कुटुंब',
      catImportant: 'महत्त्वाचे',
      remAtTime: 'कार्यक्रमाच्या वेळी',
      rem10m: '10 मिनिटे आधी',
      rem30m: '30 मिनिटे आधी',
      rem1h: '1 तास आधी',
      rem1d: '1 दिवस आधी',
      notifPanelTitle: 'सूचना व स्मरणपत्रे',
      enableNotifications: 'सूचना सुरू करा',
      notifStatusGranted: 'ब्राउझर सूचना: सुरू आहेत',
      notifStatusDefault: 'ब्राउझर सूचना: अद्याप सुरू नाहीत',
      notifStatusDenied: 'ब्राउझर सूचना: ब्राउझर सेटिंगमध्ये बंद आहेत',
      notifStatusUnsupported: 'या ब्राउझरमध्ये सूचना समर्थित नाहीत',
      notifFestivalToggle: 'पॅनेलमध्ये सणांचे स्मरण दाखवा',
      notifEventToggle: 'आगामी कार्यक्रमांसाठी ब्राउझर सूचना पाठवा',
      notifBrowserLimitation: 'हे अॅप उघडे असतानाच ब्राउझर सूचना कार्य करतात. अॅप बंद असताना सूचना मिळवण्यासाठी सर्व्हिस वर्कर आवश्यक असतो.',
      notifTodaysEvents: 'आजचे कार्यक्रम',
      notifUpcomingReminders: 'आगामी वैयक्तिक स्मरणपत्रे',
      notifFestivalReminders: 'आगामी सणांचे स्मरण',
      notifEmpty: 'सध्या कोणतीही तात्काळ सूचना नाही.',
      aiTitle: 'एआय दिनदर्शिका सहाय्यक',
      aiSub: 'पंचांग, सण व दैनंदिन नियोजन मार्गदर्शक',
      aiModeLive: 'जेमिनी लाइव्ह मोड',
      aiModeDemo: 'ऑफलाइन डेमो मोड (स्थानिक माहिती)',
      aiWelcome: 'नमस्कार! मला आजचे नागपूर पंचांग, आगामी सण, ऐतिहासिक घटना विचारा किंवा तुमचा दिवस नियोजित करून कार्यक्रम जोडा.',
      aiSuggestedLabel: 'सुचवलेले प्रश्न',
      aiPlaceholder: 'पंचांग, सण किंवा कार्यक्रमाबद्दल विचारा...',
      aiSend: 'पाठवा',
      aiThinking: 'माहिती तयार होत आहे...',
      aiCreateEventAction: 'हा कार्यक्रम जतन करा',
      aiEventDraftReady: 'तुमच्यासाठी कार्यक्रमाचा मसुदा तयार केला आहे:',
      aiPrompts: [
        'आजचे पंचांग काय आहे?',
        'माझा दिवस नियोजित करा.',
        'उद्या दुपारी 3 वाजता मीटिंग जोडा.',
        'आजच्या ऐतिहासिक घटना सांगा.',
        'पुढचा सण कधी आहे?',
        'माझे आगामी कार्यक्रम दाखवा.'
      ],
      toastEventAdded: 'वैयक्तिक कार्यक्रम जतन झाला.',
      toastEventUpdated: 'कार्यक्रम अद्यतनित झाला.',
      toastEventDeleted: 'कार्यक्रम काढून टाकला.',
      toastEventsCleared: 'सर्व कार्यक्रम काढून टाकले.',
      toastNotifEnabled: 'ब्राउझर सूचना सुरू झाल्या.',
      toastNotifDenied: 'सूचना परवानगी नाकारली.',
      toastLangChanged: 'भाषा मराठीमध्ये बदलली.',
      daysShort: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
      daysFull: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
      monthsFull: [
        'जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून',
        'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'
      ],
      monthsShort: ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टें', 'ऑक्टो', 'नोव्हें', 'डिसें'],
      menuTitle: 'इतर विभाग',
      prevDay: 'मागील दिवस',
      nextDay: 'पुढील दिवस',
      searchEventsPlaceholder: 'जतन केलेले कार्यक्रम शोधा...'
    }
  };

  /* --------------------------------------------------------------------------
   * 3. PANCHANG LOCALIZED TERMINOLOGY
   * -------------------------------------------------------------------------- */
  const PANCHANG_TERMS = {
    paksha: {
      shukla: { en: 'Shukla Paksha', hi: 'शुक्ल पक्ष', mr: 'शुक्ल पक्ष' },
      krishna: { en: 'Krishna Paksha', hi: 'कृष्ण पक्ष', mr: 'कृष्ण पक्ष' }
    },
    tithi: [
      { en: 'Pratipada', hi: 'प्रतिपदा', mr: 'प्रतिपदा' },
      { en: 'Dwitiya', hi: 'द्वितीया', mr: 'द्वितीया' },
      { en: 'Tritiya', hi: 'तृतीया', mr: 'तृतीया' },
      { en: 'Chaturthi', hi: 'चतुर्थी', mr: 'चतुर्थी' },
      { en: 'Panchami', hi: 'पंचमी', mr: 'पंचमी' },
      { en: 'Shashthi', hi: 'षष्ठी', mr: 'षष्ठी' },
      { en: 'Saptami', hi: 'सप्तमी', mr: 'सप्तमी' },
      { en: 'Ashtami', hi: 'अष्टमी', mr: 'अष्टमी' },
      { en: 'Navami', hi: 'नवमी', mr: 'नवमी' },
      { en: 'Dashami', hi: 'दशमी', mr: 'दशमी' },
      { en: 'Ekadashi', hi: 'एकादशी', mr: 'एकादशी' },
      { en: 'Dwadashi', hi: 'द्वादशी', mr: 'द्वादशी' },
      { en: 'Trayodashi', hi: 'त्रयोदशी', mr: 'त्रयोदशी' },
      { en: 'Chaturdashi', hi: 'चतुर्दशी', mr: 'चतुर्दशी' },
      { en: 'Purnima', hi: 'पूर्णिमा', mr: 'पौर्णिमा' },
      { en: 'Amavasya', hi: 'अमावस्या', mr: 'अमावस्या' }
    ],
    nakshatra: [
      { en: 'Ashwini', hi: 'अश्विनी', mr: 'अश्विनी' },
      { en: 'Bharani', hi: 'भरणी', mr: 'भरणी' },
      { en: 'Krittika', hi: 'कृत्तिका', mr: 'कृत्तिका' },
      { en: 'Rohini', hi: 'रोहिणी', mr: 'रोहिणी' },
      { en: 'Mrigashira', hi: 'मृगशीर्ष', mr: 'मृगशीर्ष' },
      { en: 'Ardra', hi: 'आर्द्रा', mr: 'आर्द्रा' },
      { en: 'Punarvasu', hi: 'पुनर्वसु', mr: 'पुनर्वसु' },
      { en: 'Pushya', hi: 'पुष्य', mr: 'पुष्य' },
      { en: 'Ashlesha', hi: 'अश्लेषा', mr: 'आश्लेषा' },
      { en: 'Magha', hi: 'मघा', mr: 'मघा' },
      { en: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी', mr: 'पूर्वा फाल्गुनी' },
      { en: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी', mr: 'उत्तरा फाल्गुनी' },
      { en: 'Hasta', hi: 'हस्त', mr: 'हस्त' },
      { en: 'Chitra', hi: 'चित्रा', mr: 'चित्रा' },
      { en: 'Swati', hi: 'स्वाती', mr: 'स्वाती' },
      { en: 'Vishakha', hi: 'विशाखा', mr: 'विशाखा' },
      { en: 'Anuradha', hi: 'अनुराधा', mr: 'अनुराधा' },
      { en: 'Jyeshtha', hi: 'ज्येष्ठा', mr: 'ज्येष्ठा' },
      { en: 'Mula', hi: 'मूल', mr: 'मूळ' },
      { en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', mr: 'पूर्वाषाढा' },
      { en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', mr: 'उत्तराषाढा' },
      { en: 'Shravana', hi: 'श्रवण', mr: 'श्रवण' },
      { en: 'Dhanishtha', hi: 'धनिष्ठा', mr: 'धनिष्ठा' },
      { en: 'Shatabhisha', hi: 'शतभिषा', mr: 'शततारका' },
      { en: 'Purva Bhadrapada', hi: 'पूर्वा भाद्रपद', mr: 'पूर्वा भाद्रपदा' },
      { en: 'Uttara Bhadrapada', hi: 'उत्तरा भाद्रपद', mr: 'उत्तरा भाद्रपदा' },
      { en: 'Revati', hi: 'रेवती', mr: 'रेवती' }
    ],
    yoga: [
      { en: 'Vishkumbha', hi: 'विष्कुम्भ', mr: 'विष्कुंभ' },
      { en: 'Priti', hi: 'प्रीति', mr: 'प्रीती' },
      { en: 'Ayushman', hi: 'आयुष्मान', mr: 'आयुष्मान' },
      { en: 'Saubhagya', hi: 'सौभाग्य', mr: 'सौभाग्य' },
      { en: 'Shobhana', hi: 'शोभन', mr: 'शोभन' },
      { en: 'Atiganda', hi: 'अतिगण्ड', mr: 'अतिगंड' },
      { en: 'Sukarma', hi: 'सुकर्मा', mr: 'सुकर्मा' },
      { en: 'Dhriti', hi: 'धृति', mr: 'धृती' },
      { en: 'Shula', hi: 'शूल', mr: 'शूल' },
      { en: 'Ganda', hi: 'गण्ड', mr: 'गंड' },
      { en: 'Vriddhi', hi: 'वृद्धि', mr: 'वृद्धी' },
      { en: 'Dhruva', hi: 'ध्रुव', mr: 'ध्रुव' },
      { en: 'Vyaghata', hi: 'व्याघात', mr: 'व्याघात' },
      { en: 'Harshana', hi: 'हर्षण', mr: 'हर्षण' },
      { en: 'Vajra', hi: 'वज्र', mr: 'वज्र' },
      { en: 'Siddhi', hi: 'सिद्धि', mr: 'सिद्धी' },
      { en: 'Vyatipata', hi: 'व्यतीपात', mr: 'व्यतीपात' },
      { en: 'Variyan', hi: 'वरीयान', mr: 'वरीयान' },
      { en: 'Parigha', hi: 'परिघ', mr: 'परिघ' },
      { en: 'Shiva', hi: 'शिव', mr: 'शिव' },
      { en: 'Siddha', hi: 'सिद्ध', mr: 'सिद्ध' },
      { en: 'Sadhya', hi: 'साध्य', mr: 'साध्य' },
      { en: 'Shubha', hi: 'शुभ', mr: 'शुभ' },
      { en: 'Shukla', hi: 'शुक्ल', mr: 'शुक्ल' },
      { en: 'Brahma', hi: 'ब्रह्म', mr: 'ब्रह्म' },
      { en: 'Indra', hi: 'इन्द्र', mr: 'इंद्र' },
      { en: 'Vaidhriti', hi: 'वैधृति', mr: 'वैधृती' }
    ],
    karana: [
      { en: 'Bava', hi: 'बव', mr: 'बव' },
      { en: 'Balava', hi: 'बालव', mr: 'बालव' },
      { en: 'Kaulava', hi: 'कौलव', mr: 'कौलव' },
      { en: 'Taitila', hi: 'तैतिल', mr: 'तैतिल' },
      { en: 'Garaja', hi: 'गरज', mr: 'गरज' },
      { en: 'Vanija', hi: 'वणिज', mr: 'वणिज' },
      { en: 'Vishti (Bhadra)', hi: 'विष्टि (भद्रा)', mr: 'विष्टी (भद्रा)' },
      { en: 'Shakuni', hi: 'शकुनि', mr: 'शकुनी' },
      { en: 'Chatushpada', hi: 'चतुष्पद', mr: 'चतुष्पाद' },
      { en: 'Naga', hi: 'नाग', mr: 'नाग' },
      { en: 'Kimstughna', hi: 'किंस्तुघ्न', mr: 'किंस्तुघ्न' }
    ],
    masa: [
      { en: 'Chaitra', hi: 'चैत्र', mr: 'चैत्र' },
      { en: 'Vaishakha', hi: 'वैशाख', mr: 'वैशाख' },
      { en: 'Jyeshtha', hi: 'ज्येष्ठ', mr: 'ज्येष्ठ' },
      { en: 'Ashadha', hi: 'आषाढ़', mr: 'आषाढ' },
      { en: 'Shravana', hi: 'श्रावण', mr: 'श्रावण' },
      { en: 'Bhadrapada', hi: 'भाद्रपद', mr: 'भाद्रपद' },
      { en: 'Ashwin', hi: 'आश्विन', mr: 'आश्विन' },
      { en: 'Kartik', hi: 'कार्तिक', mr: 'कार्तिक' },
      { en: 'Margashirsha', hi: 'मार्गशीर्ष', mr: 'मार्गशीर्ष' },
      { en: 'Pausha', hi: 'पौष', mr: 'पौष' },
      { en: 'Magha', hi: 'माघ', mr: 'माघ' },
      { en: 'Phalguna', hi: 'फाल्गुन', mr: 'फाल्गुन' }
    ],
    ritu: [
      { en: 'Vasanta (Spring)', hi: 'वसंत ऋतु', mr: 'वसंत ऋतू' },
      { en: 'Grishma (Summer)', hi: 'ग्रीष्म ऋतु', mr: 'ग्रीष्म ऋतू' },
      { en: 'Varsha (Monsoon)', hi: 'वर्षा ऋतु', mr: 'वर्षा ऋतू' },
      { en: 'Sharad (Autumn)', hi: 'शरद ऋतु', mr: 'शरद ऋतू' },
      { en: 'Hemanta (Pre-Winter)', hi: 'हेमंत ऋतु', mr: 'हेमंत ऋतू' },
      { en: 'Shishira (Winter)', hi: 'शिशिर ऋतु', mr: 'शिशिर ऋतू' }
    ]
  };

  /* --------------------------------------------------------------------------
   * 4. VERIFIED INDIAN FESTIVAL DATASET (Year-Specific Lunar Calendar Dates)
   * --------------------------------------------------------------------------
   * Hindu festivals follow the lunisolar Panchang calendar, so their Gregorian
   * dates shift each year. We store verified year-specific dates for 2025–2028
   * rather than assuming fixed Gregorian dates.
   * -------------------------------------------------------------------------- */
  const VERIFIED_FESTIVAL_YEARS = [2025, 2026, 2027, 2028];

  const FESTIVAL_CATALOG = {
    makar_sankranti: {
      image: IMAGES.sankranti,
      motif: 'sun',
      en: {
        name: 'Makar Sankranti',
        tithi: 'Pausha Masa • Sun enters Makara Rashi',
        shortDesc: 'Celebrates the Sun’s auspicious northward journey (Uttarayan) and the winter harvest across India.',
        significance: 'In Maharashtra, families exchange sesame-jaggery sweets (Til-Gul) wishing warmth and harmony: "Til-gul ghya, god god bola."'
      },
      hi: {
        name: 'मकर संक्रांति',
        tithi: 'पौष मास • सूर्य का मकर राशि में प्रवेश',
        shortDesc: 'सूर्य के उत्तरायण होने और नई फसल के स्वागत का पावन पर्व।',
        significance: 'तिल-गुड़ के लड्डू बाँटकर मधुर संबंधों की कामना की जाती है और पतंग उड़ाई जाती है।'
      },
      mr: {
        name: 'मकर संक्रांत',
        tithi: 'पौष मास • सूर्याचा मकर राशीत प्रवेश',
        shortDesc: 'सूर्याच्या उत्तरायण प्रवासाचा आणि नव्या हंगामाचा आनंददायी सण.',
        significance: 'महाराष्ट्रात "तिळगूळ घ्या, गोड गोड बोला" असे म्हणत स्नेह आणि गोडवा जपला जातो.'
      }
    },
    mahashivratri: {
      image: IMAGES.diwali,
      motif: 'lotus',
      en: {
        name: 'Mahashivratri',
        tithi: 'Magha / Phalguna Krishna Chaturdashi',
        shortDesc: 'The sacred night dedicated to Lord Shiva, observed with fasting, meditation, and temple vigils.',
        significance: 'Symbolizes overcoming darkness and ignorance through inner stillness, devotion, and Bilva leaf offerings.'
      },
      hi: {
        name: 'महाशिवरात्रि',
        tithi: 'माघ / फाल्गुन कृष्ण चतुर्दशी',
        shortDesc: 'भगवान शिव की आराधना, उपवास, ध्यान और रात्रि जागरण का महापर्व।',
        significance: 'बेलपत्र अर्पण और रुद्राभिषेक के साथ आत्मशुद्धि एवं आध्यात्मिक शांति की कामना की जाती है।'
      },
      mr: {
        name: 'महाशिवरात्री',
        tithi: 'माघ कृष्ण चतुर्दशी',
        shortDesc: 'भगवान शंकराच्या उपासनेची, उपवासाची आणि जागरणाची पवित्र रात्र.',
        significance: 'बेलपत्र अर्पण, शिवपूजन आणि ध्यानाद्वारे शांतता व साधनेचा संकल्प केला जातो.'
      }
    },
    holi: {
      image: IMAGES.holi,
      motif: 'gulal',
      en: {
        name: 'Holi (Dhulivandan)',
        tithi: 'Phalguna Purnima / Pratipada',
        shortDesc: 'The vibrant spring festival of colors celebrating community joy, renewal, and the arrival of spring.',
        significance: 'Follows Holika Dahan, honoring the triumph of devotion and goodness with organic gulal and festive Puran Poli.'
      },
      hi: {
        name: 'होली (धुलेंडी)',
        tithi: 'फाल्गुन पूर्णिमा / प्रतिपदा',
        shortDesc: 'वसंत ऋतु के आगमन, रंगों और आपसी प्रेम-सौहार्द का उल्लासपूर्ण पर्व।',
        significance: 'होलिका दहन के बाद रंग-गुलाल और पारंपरिक मिठाइयों के साथ बुराई पर अच्छाई की विजय मनाई जाती है।'
      },
      mr: {
        name: 'होळी (धूलिवंदन)',
        tithi: 'फाल्गुन पौर्णिमा / प्रतिपदा',
        shortDesc: 'वसंत ऋतूच्या आगमनाचा, रंगांचा आणि स्नेहाचा आनंदोत्सव.',
        significance: 'होलिका दहन आणि पुरणपोळीच्या नैवेद्यानंतर गुलाल उधळून एकता व आनंद साजरा केला जातो.'
      }
    },
    gudi_padwa: {
      image: IMAGES.dussehra,
      motif: 'kalash',
      en: {
        name: 'Gudi Padwa',
        tithi: 'Chaitra Shukla Pratipada',
        shortDesc: 'The traditional Maharashtrian New Year marking the beginning of Chaitra and the spring harvest.',
        significance: 'Households hoist a decorated Gudi with silk cloth, neem leaves, and brass kalash for prosperity and auspicious beginnings.'
      },
      hi: {
        name: 'गुड़ी पड़वा',
        tithi: 'चैत्र शुक्ल प्रतिपदा',
        shortDesc: 'महाराष्ट्र और हिंदू नववर्ष के शुभारंभ का पावन पर्व।',
        significance: 'घरों के बाहर रेशमी वस्त्र, नीम की पत्तियों और तांबे के कलश से सुसज्जित गुड़ी फहराकर समृद्धि की कामना की जाती है।'
      },
      mr: {
        name: 'गुढीपाडवा',
        tithi: 'चैत्र शुद्ध प्रतिपदा',
        shortDesc: 'मराठी नववर्षाचा आणि वसंत ऋतूतील नव्या संकल्पांचा मंगल सण.',
        significance: 'दारी रेशमी वस्त्र, कडुलिंबाची पाने, गाठी व तांब्याचा कलश असलेली गुढी उभारून सुख-समृद्धीचे स्वागत केले जाते.'
      }
    },
    ram_navami: {
      image: IMAGES.dussehra,
      motif: 'sun',
      en: {
        name: 'Ram Navami',
        tithi: 'Chaitra Shukla Navami',
        shortDesc: 'Celebrates the birth of Lord Rama, the embodiment of dharma, compassion, and righteous conduct.',
        significance: 'Concludes Chaitra Navratri with midday prayers (Madhyahna), Ramayana recitations, and devotional bhajans.'
      },
      hi: {
        name: 'राम नवमी',
        tithi: 'चैत्र शुक्ल नवमी',
        shortDesc: 'मर्यादा पुरुषोत्तम श्री राम के जन्मोत्सव का पावन पर्व।',
        significance: 'चैत्र नवरात्रि के समापन पर मध्याह्न पूजन, रामायण पाठ और धर्म-सत्य के आदर्शों का स्मरण किया जाता है।'
      },
      mr: {
        name: 'राम नवमी',
        tithi: 'चैत्र शुद्ध नवमी',
        shortDesc: 'प्रभू श्रीरामचंद्रांच्या जन्मोत्सवाचा भक्तिमय सण.',
        significance: 'दुपारी १२ वाजता श्रीराम जन्मोत्सव, सुंठवडा प्रसाद आणि रामायण पठण करून आदर्शांचे स्मरण केले जाते.'
      }
    },
    guru_purnima: {
      image: IMAGES.astronomy,
      motif: 'lotus',
      en: {
        name: 'Guru Purnima',
        tithi: 'Ashadha Shukla Purnima',
        shortDesc: 'A sacred day of gratitude honoring teachers, mentors, and Maharishi Ved Vyasa.',
        significance: 'Students and seekers pay tribute to their Gurus who illuminate the path of knowledge and wisdom.'
      },
      hi: {
        name: 'गुरु पूर्णिमा',
        tithi: 'आषाढ़ शुक्ल पूर्णिमा',
        shortDesc: 'महर्षि वेदव्यास और समस्त गुरुजनों के प्रति कृतज्ञता व्यक्त करने का पावन दिवस।',
        significance: 'शिष्य अपने शिक्षकों और मार्गदर्शकों का सम्मान कर ज्ञान के प्रति श्रद्धा प्रकट करते हैं।'
      },
      mr: {
        name: 'गुरुपौर्णिमा',
        tithi: 'आषाढ शुद्ध पौर्णिमा',
        shortDesc: 'महर्षी वेदव्यास आणि सर्व गुरूंप्रती कृतज्ञता व्यक्त करण्याचा मंगल दिवस.',
        significance: 'विद्यार्थी व साधक आपल्या मार्गदर्शक गुरूंचे पूजन करून ज्ञानाचा सन्मान करतात.'
      }
    },
    raksha_bandhan: {
      image: IMAGES.sankranti,
      motif: 'kalash',
      en: {
        name: 'Raksha Bandhan',
        tithi: 'Shravana Shukla Purnima',
        shortDesc: 'Celebrates the cherished bond of care, protection, and lifelong affection between siblings.',
        significance: 'Sisters tie a sacred Rakhi thread around their brothers’ wrists accompanied by tilak, sweets, and blessings.'
      },
      hi: {
        name: 'रक्षा बंधन',
        tithi: 'श्रावण शुक्ल पूर्णिमा',
        shortDesc: 'भाई-बहन के अटूट स्नेह, विश्वास और रक्षा के संकल्प का पावन पर्व।',
        significance: 'बहनें भाई की कलाई पर राखी बाँधकर दीर्घायु की कामना करती हैं और भाई सदैव रक्षा का वचन देते हैं।'
      },
      mr: {
        name: 'रक्षाबंधन (नारळी पौर्णिमा)',
        tithi: 'श्रावण शुद्ध पौर्णिमा',
        shortDesc: 'बहीण-भावाच्या प्रेमळ नात्याचा आणि विश्वासाचा सण.',
        significance: 'बहीण भावाला राखी बांधून ओवाळते व दीर्घायुष्याची कामना करते; कोकणात नारळी पौर्णिमा साजरी होते.'
      }
    },
    janmashtami: {
      image: IMAGES.diwali,
      motif: 'lotus',
      en: {
        name: 'Krishna Janmashtami',
        tithi: 'Shravana / Bhadrapada Krishna Ashtami',
        shortDesc: 'Marks the midnight birth of Lord Krishna with devotional singing, fasting, and Dahi Handi celebrations.',
        significance: 'Celebrates Krishna’s joyful wisdom and the timeless philosophy of Nishkama Karma taught in the Bhagavad Gita.'
      },
      hi: {
        name: 'श्रीकृष्ण जन्माष्टमी',
        tithi: 'भाद्रपद कृष्ण अष्टमी',
        shortDesc: 'भगवान श्रीकृष्ण के मध्यरात्रि जन्मोत्सव का भक्तिमय पर्व।',
        significance: 'व्रत, भजन-कीर्तन, झांकियों और दही-हांडी उत्सव के साथ गीता के कर्मयोग संदेश का स्मरण होता है।'
      },
      mr: {
        name: 'श्रीकृष्ण जन्माष्टमी',
        tithi: 'श्रावण कृष्ण अष्टमी',
        shortDesc: 'भगवान श्रीकृष्णाच्या मध्यरात्रीच्या जन्मोत्सवाचा भक्तिपूर्ण सण.',
        significance: 'भजन, उपवास, कृष्णजन्म सोहळा आणि दुसऱ्या दिवशी दहीहंडी उत्सव मोठ्या उत्साहात साजरा होतो.'
      }
    },
    ganesh_chaturthi: {
      image: IMAGES.ganesh,
      motif: 'ganesh',
      en: {
        name: 'Ganesh Chaturthi',
        tithi: 'Bhadrapada Shukla Chaturthi',
        shortDesc: 'Ten-day celebration welcoming Lord Ganesha, remover of obstacles and patron of wisdom and arts.',
        significance: 'Deeply cherished across Nagpur and Maharashtra with clay idols, Modak offerings, and community Aartis.'
      },
      hi: {
        name: 'गणेश चतुर्थी',
        tithi: 'भाद्रपद शुक्ल चतुर्थी',
        shortDesc: 'विघ्नहर्ता भगवान श्री गणेश के आगमन का दस दिवसीय महापर्व।',
        significance: 'नागपुर और महाराष्ट्र में मिट्टी की प्रतिमा स्थापना, मोदक नैवेद्य और सामूहिक आरती के साथ मनाया जाता है।'
      },
      mr: {
        name: 'गणेश चतुर्थी',
        tithi: 'भाद्रपद शुद्ध चतुर्थी',
        shortDesc: 'विघ्नहर्ता श्री गणरायाच्या आगमनाचा दहा दिवसांचा भव्य उत्सव.',
        significance: 'नागपूर आणि संपूर्ण महाराष्ट्रात शाडूच्या मूर्तीची प्रतिष्ठापना, उकडीचे मोदक आणि आरतीने उत्साह फुलतो.'
      }
    },
    navratri: {
      image: IMAGES.dussehra,
      motif: 'kalash',
      en: {
        name: 'Sharad Navratri Begins (Ghatasthapana)',
        tithi: 'Ashwin Shukla Pratipada',
        shortDesc: 'Nine sacred nights dedicated to Goddess Durga and the nine forms of divine Shakti.',
        significance: 'Begins with Ghatasthapana (sacred pot installation), followed by nine days of devotion, Garba, and fasting.'
      },
      hi: {
        name: 'शारदीय नवरात्रि आरंभ (घटस्थापना)',
        tithi: 'आश्विन शुक्ल प्रतिपदा',
        shortDesc: 'माँ दुर्गा के नौ स्वरूपों की आराधना का नौ दिवसीय शक्ति पर्व।',
        significance: 'कलश स्थापना (घटस्थापना) के साथ भक्ति, उपवास और देवी पूजन का शुभारंभ होता है।'
      },
      mr: {
        name: 'शारदीय नवरात्रोत्सव प्रारंभ (घटस्थापना)',
        tithi: 'आश्विन शुद्ध प्रतिपदा',
        shortDesc: 'आदिशक्ती माँ दुर्गेच्या नऊ रूपांच्या उपासनेचा पवित्र नऊ रात्रींचा उत्सव.',
        significance: 'घटस्थापना, अखंड नंदादीप, उपवास आणि देवीच्या स्तोत्रपठणाने सणाला सुरुवात होते.'
      }
    },
    dussehra: {
      image: IMAGES.dussehra,
      motif: 'kalash',
      en: {
        name: 'Dussehra (Vijayadashami)',
        tithi: 'Ashwin Shukla Dashami',
        shortDesc: 'Celebrates the victory of righteousness and marks one of the most auspicious days for new ventures.',
        significance: 'In Maharashtra, people perform Ayudha Puja and exchange Apta leaves ("Sona") wishing golden prosperity.'
      },
      hi: {
        name: 'दशहरा (विजयादशमी)',
        tithi: 'आश्विन शुक्ल दशमी',
        shortDesc: 'असत्य पर सत्य की विजय और शुभ कार्यों के आरंभ का महापर्व।',
        significance: 'शस्त्र पूजा, रावण दहन और आपटा के पत्ते (सोना) भेंट कर मंगलकामनाएँ दी जाती हैं।'
      },
      mr: {
        name: 'दसरा (विजयादशमी)',
        tithi: 'आश्विन शुद्ध दशमी',
        shortDesc: 'असत्यावर सत्याच्या विजयाचा आणि साडेतीन मुहूर्तांपैकी एक अत्यंत शुभ दिवस.',
        significance: 'महाराष्ट्रात सीमोल्लंघन, शस्त्रपूजन आणि आपट्याची पाने ("सोनं") देऊन शुभेच्छा दिल्या जातात.'
      }
    },
    diwali: {
      image: IMAGES.diwali,
      motif: 'diya',
      en: {
        name: 'Diwali (Lakshmi Puja)',
        tithi: 'Ashwin / Kartik Amavasya',
        shortDesc: 'The Festival of Lights celebrating inner illumination, wisdom, and prosperity with oil lamps and rangoli.',
        significance: 'Homes glow with brass diyas and floral rangoli while families perform Lakshmi Puja and share festive sweets.'
      },
      hi: {
        name: 'दीपावली (लक्ष्मी पूजन)',
        tithi: 'कार्तिक अमावस्या',
        shortDesc: 'अंधकार पर प्रकाश और अज्ञान पर ज्ञान की विजय का महापर्व।',
        significance: 'घरों को दीपों व रंगोली से सजाकर माँ लक्ष्मी और श्री गणेश का पूजन किया जाता है।'
      },
      mr: {
        name: 'दिवाळी (लक्ष्मीपूजन)',
        tithi: 'आश्विन अमावस्या',
        shortDesc: 'अंधारावर प्रकाशाच्या आणि मांगल्याच्या विजयाचा दीपोत्सव.',
        significance: 'दारी पणत्या, आकाशकंदील व रांगोळी सजवून लक्ष्मीपूजन आणि फराळाचा आनंद साजरा केला जातो.'
      }
    },
    gita_jayanti: {
      image: IMAGES.diwali,
      motif: 'lotus',
      en: {
        name: 'Gita Jayanti & Mokshada Ekadashi',
        tithi: 'Margashirsha Shukla Ekadashi',
        shortDesc: 'Commemorates the sacred day the Bhagavad Gita was revealed on the battlefield of Kurukshetra.',
        significance: 'Observed with Gita chapter recitations, evening diya lighting, and Mokshada Ekadashi fasting.'
      },
      hi: {
        name: 'गीता जयंती एवं मोक्षदा एकादशी',
        tithi: 'मार्गशीर्ष शुक्ल एकादशी',
        shortDesc: 'श्रीमद्भगवद्गीता के पावन उपदेश के प्राकट्य दिवस का स्मरण पर्व।',
        significance: 'गीता पाठ, दीपदान और मोक्षदा एकादशी व्रत के साथ आध्यात्मिक चिंतन किया जाता है।'
      },
      mr: {
        name: 'गीता जयंती व मोक्षदा एकादशी',
        tithi: 'मार्गशीर्ष शुद्ध एकादशी',
        shortDesc: 'श्रीमद्भगवद्गीतेच्या उपदेशाचा पावन स्मरण दिवस.',
        significance: 'गीता पठण, दीपप्रज्वलन आणि मोक्षदा एकादशी व्रताने आध्यात्मिक मनन केले जाते.'
      }
    }
  };

  /**
   * Verified year-specific date mappings (Nagpur / India IST Panchang).
   * Keys are YYYY-MM-DD so lookups are O(1) and strictly year-accurate.
   */
  const FESTIVAL_DATES = [
    // 2025 Verified Dates
    { date: '2025-01-14', key: 'makar_sankranti' },
    { date: '2025-02-26', key: 'mahashivratri' },
    { date: '2025-03-14', key: 'holi' },
    { date: '2025-03-30', key: 'gudi_padwa' },
    { date: '2025-04-06', key: 'ram_navami' },
    { date: '2025-07-10', key: 'guru_purnima' },
    { date: '2025-08-09', key: 'raksha_bandhan' },
    { date: '2025-08-16', key: 'janmashtami' },
    { date: '2025-08-27', key: 'ganesh_chaturthi' },
    { date: '2025-09-22', key: 'navratri' },
    { date: '2025-10-02', key: 'dussehra' },
    { date: '2025-10-20', key: 'diwali' },
    { date: '2025-12-01', key: 'gita_jayanti' },

    // 2026 Verified Dates
    { date: '2026-01-14', key: 'makar_sankranti' },
    { date: '2026-02-15', key: 'mahashivratri' },
    { date: '2026-03-04', key: 'holi' },
    { date: '2026-03-19', key: 'gudi_padwa' },
    { date: '2026-03-26', key: 'ram_navami' },
    { date: '2026-07-29', key: 'guru_purnima' },
    { date: '2026-08-28', key: 'raksha_bandhan' },
    { date: '2026-09-04', key: 'janmashtami' },
    { date: '2026-09-14', key: 'ganesh_chaturthi' },
    { date: '2026-10-11', key: 'navratri' },
    { date: '2026-10-20', key: 'dussehra' },
    { date: '2026-11-08', key: 'diwali' },
    { date: '2026-12-20', key: 'gita_jayanti' },

    // 2027 Verified Dates
    { date: '2027-01-14', key: 'makar_sankranti' },
    { date: '2027-03-06', key: 'mahashivratri' },
    { date: '2027-03-22', key: 'holi' },
    { date: '2027-04-07', key: 'gudi_padwa' },
    { date: '2027-04-15', key: 'ram_navami' },
    { date: '2027-07-18', key: 'guru_purnima' },
    { date: '2027-08-17', key: 'raksha_bandhan' },
    { date: '2027-08-25', key: 'janmashtami' },
    { date: '2027-09-04', key: 'ganesh_chaturthi' },
    { date: '2027-09-30', key: 'navratri' },
    { date: '2027-10-09', key: 'dussehra' },
    { date: '2027-10-29', key: 'diwali' },
    { date: '2027-12-09', key: 'gita_jayanti' },

    // 2028 Verified Dates
    { date: '2028-01-15', key: 'makar_sankranti' },
    { date: '2028-02-23', key: 'mahashivratri' },
    { date: '2028-03-11', key: 'holi' },
    { date: '2028-03-27', key: 'gudi_padwa' },
    { date: '2028-04-03', key: 'ram_navami' },
    { date: '2028-07-06', key: 'guru_purnima' },
    { date: '2028-08-05', key: 'raksha_bandhan' },
    { date: '2028-08-13', key: 'janmashtami' },
    { date: '2028-08-23', key: 'ganesh_chaturthi' },
    { date: '2028-09-19', key: 'navratri' },
    { date: '2028-09-28', key: 'dussehra' },
    { date: '2028-10-17', key: 'diwali' },
    { date: '2028-11-27', key: 'gita_jayanti' }
  ];

  // Expand festival records for easy filtering and lookup
  const FESTIVALS = FESTIVAL_DATES.map(function (entry) {
    const parts = entry.date.split('-');
    const template = FESTIVAL_CATALOG[entry.key];
    return {
      id: entry.key + '_' + parts[0],
      key: entry.key,
      date: entry.date,
      year: Number(parts[0]),
      month: Number(parts[1]),
      day: Number(parts[2]),
      image: template.image,
      motif: template.motif,
      en: template.en,
      hi: template.hi,
      mr: template.mr
    };
  });

  /* --------------------------------------------------------------------------
   * 5. PREDEFINED HISTORICAL STORIES DATABASE ("On This Day – आज के दिन")
   * --------------------------------------------------------------------------
   * These are verified, curated educational records stored in data.js.
   * They are NOT fabricated by AI.
   * -------------------------------------------------------------------------- */
  const HISTORICAL_STORIES = [
    {
      id: 'hist-12-06',
      monthDay: '12-06',
      year: '1956',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'Mahaparinirvan Diwas — Tribute to Dr. B. R. Ambedkar',
        summary: 'Honoring the chief architect of the Indian Constitution, jurist, economist, and social reformer who deeply shaped Nagpur and modern India.',
        fullStory: 'On 6 December 1956, Bharat Ratna Dr. Bhimrao Ramji Ambedkar attained Mahaparinirvan. As Chairman of the Constitution Drafting Committee, he championed liberty, equality, and fraternity. Nagpur holds enduring historic significance in his legacy as the site of Deekshabhoomi (14 October 1956).'
      },
      hi: {
        title: 'महापरिनिर्वाण दिवस — डॉ. भीमराव आंबेडकर को नमन',
        summary: 'भारतीय संविधान के प्रमुख शिल्पकार, विधिवेत्ता, अर्थशास्त्री और समाज सुधारक डॉ. बी. आर. आंबेडकर का स्मरण दिवस।',
        fullStory: '6 दिसंबर 1956 को भारत रत्न डॉ. भीमराव रामजी आंबेडकर का महापरिनिर्वाण हुआ। संविधान प्रारूप समिति के अध्यक्ष के रूप में उन्होंने समता, स्वतंत्रता और बंधुता के मूल्य स्थापित किए। नागपुर की दीक्षाभूमि उनके ऐतिहासिक योगदान का अमिट प्रतीक है।'
      },
      mr: {
        title: 'महापरिनिर्वाण दिन — डॉ. बाबासाहेब आंबेडकर यांना अभिवादन',
        summary: 'भारतीय राज्यघटनेचे शिल्पकार, थोर कायदेपंडित आणि समाजसुधारक डॉ. बाबासाहेब आंबेडकर यांचा स्मृतिदिन.',
        fullStory: '६ डिसेंबर १९५६ रोजी भारतरत्न डॉ. भीमराव रामजी आंबेडकर यांचे महापरिनिर्वाण झाले. मसुदा समितीचे अध्यक्ष म्हणून त्यांनी समता, स्वातंत्र्य व बंधुतेचा पाया घातला. नागपूर येथील दीक्षाभूमी त्यांच्या कार्याची ऐतिहासिक साक्ष देते.'
      }
    },
    {
      id: 'hist-12-07',
      monthDay: '12-07',
      year: '1949',
      category: 'observance',
      image: IMAGES.astronomy,
      en: {
        title: 'Armed Forces Flag Day (India) & Civil Aviation Day',
        summary: 'Observed across India since 1949 to honor the courage of soldiers, sailors, and airmen while supporting veterans and their families.',
        fullStory: 'Armed Forces Flag Day has been observed every year on 7 December since 1949 to commemorate India’s defence personnel and collect contributions for the welfare of ex-servicemen and martyrs’ families. 7 December is also recognized globally as International Civil Aviation Day.'
      },
      hi: {
        title: 'सशस्त्र सेना झंडा दिवस एवं अंतर्राष्ट्रीय नागरिक उड्डयन दिवस',
        summary: '1949 से प्रतिवर्ष 7 दिसंबर को भारतीय सेना के वीर जवानों और पूर्व सैनिकों के सम्मान में मनाया जाता है।',
        fullStory: 'भारत में 7 दिसंबर 1949 से सशस्त्र सेना झंडा दिवस मनाया जा रहा है। यह दिवस थल, जल और वायु सेना के जवानों के बलिदान को नमन करने और पूर्व सैनिकों के कल्याण हेतु समर्पित है। इसी दिन अंतर्राष्ट्रीय नागरिक उड्डयन दिवस भी मनाया जाता है।'
      },
      mr: {
        title: 'सशस्त्र सेना ध्वज दिन व आंतरराष्ट्रीय नागरी विमान वाहतूक दिन',
        summary: '१९४९ पासून दरवर्षी ७ डिसेंबर रोजी भारतीय सैन्यातील शूर जवानांच्या आणि माजी सैनिकांच्या सन्मानार्थ पाळला जातो.',
        fullStory: '७ डिसेंबर १९४९ पासून भारतात सशस्त्र सेना ध्वज दिन साजरा केला जातो. देशाच्या रक्षणासाठी समर्पित जवान व त्यांच्या कुटुंबीयांच्या कल्याणासाठी हा दिवस महत्त्वाचा आहे. याच दिवशी आंतरराष्ट्रीय नागरी विमान वाहतूक दिनही साजरा होतो.'
      }
    },
    {
      id: 'hist-12-09',
      monthDay: '12-09',
      year: '1946',
      category: 'indian-history',
      image: IMAGES.astronomy,
      en: {
        title: 'First Sitting of India’s Constituent Assembly',
        summary: 'On 9 December 1946, the Constituent Assembly of India convened for the first time in New Delhi to begin framing the Constitution.',
        fullStory: 'Dr. Sachchidananda Sinha presided as temporary Chairman at the historic opening session of the Constituent Assembly on 9 December 1946. Over the next two years, eleven months, and eighteen days, delegates deliberated to craft the world’s longest written democratic constitution.'
      },
      hi: {
        title: 'भारतीय संविधान सभा की पहली बैठक',
        summary: '9 दिसंबर 1946 को नई दिल्ली में संविधान सभा की प्रथम ऐतिहासिक बैठक आयोजित हुई।',
        fullStory: '9 दिसंबर 1946 को डॉ. सच्चिदानंद सिन्हा की अस्थायी अध्यक्षता में भारतीय संविधान सभा का पहला सत्र आरंभ हुआ। इस सभा ने गहन विचार-विमर्श के बाद स्वतंत्र भारत के लोकतांत्रिक संविधान का निर्माण किया।'
      },
      mr: {
        title: 'भारतीय संविधान सभेची पहिली बैठक',
        summary: '९ डिसेंबर १९४६ रोजी नवी दिल्ली येथे भारतीय संविधान सभेचे पहिले ऐतिहासिक अधिवेशन सुरू झाले.',
        fullStory: 'डॉ. सच्चिदानंद सिन्हा यांच्या हंगामी अध्यक्षतेखाली ९ डिसेंबर १९४६ रोजी संविधान सभेची पहिली बैठक पार पडली. त्यानंतर सखोल चर्चेतून स्वतंत्र भारताची लोकशाही राज्यघटना साकार झाली.'
      }
    },
    {
      id: 'hist-12-10',
      monthDay: '12-10',
      year: '1948',
      category: 'observance',
      image: IMAGES.astronomy,
      en: {
        title: 'Human Rights Day & C. Rajagopalachari Birth Anniversary',
        summary: 'Marks the adoption of the Universal Declaration of Human Rights (1948) and the birth of freedom leader Chakravarti Rajagopalachari (1878).',
        fullStory: 'On 10 December 1948, the United Nations General Assembly adopted the Universal Declaration of Human Rights. This date also marks the 1878 birth anniversary of Bharat Ratna C. Rajagopalachari, the first and last Indian Governor-General of independent India.'
      },
      hi: {
        title: 'मानवाधिकार दिवस एवं चक्रवर्ती राजगोपालाचारी जयंती',
        summary: '1948 में संयुक्त राष्ट्र द्वारा मानवाधिकार घोषणा को स्वीकृति और भारत रत्न सी. राजगोपालाचारी की जयंती।',
        fullStory: '10 दिसंबर 1948 को संयुक्त राष्ट्र महासभा ने मानवाधिकारों की सार्वभौम घोषणा को अपनाया। इसी तिथि को 1878 में स्वतंत्र भारत के प्रथम भारतीय गवर्नर-जनरल चक्रवर्ती राजगोपालाचारी का जन्म हुआ था।'
      },
      mr: {
        title: 'मानवाधिकार दिन व सी. राजगोपालाचारी जयंती',
        summary: '१९४८ मध्ये जागतिक मानवाधिकार जाहीरनाम्याचा स्वीकार आणि भारतरत्न चक्रवर्ती राजगोपालाचारी यांची जयंती.',
        fullStory: '१० डिसेंबर १९४८ रोजी संयुक्त राष्ट्रांनी मानवाधिकार जाहीरनामा स्वीकारला. याच तारखेस १८७८ मध्ये स्वतंत्र भारताचे पहिले भारतीय गव्हर्नर जनरल सी. राजगोपालाचारी यांचा जन्म झाला.'
      }
    },
    {
      id: 'hist-12-16',
      monthDay: '12-16',
      year: '1971',
      category: 'indian-history',
      image: IMAGES.astronomy,
      en: {
        title: 'Vijay Diwas — 1971 Victory Commemoration',
        summary: 'India commemorates the decisive military victory of 16 December 1971 and the courage of its armed forces.',
        fullStory: 'Observed every year on 16 December, Vijay Diwas remembers the historic victory of the Indian Armed Forces in the 1971 war, which led to the liberation of Bangladesh. Tributes are paid at war memorials nationwide.'
      },
      hi: {
        title: 'विजय दिवस — 1971 की ऐतिहासिक विजय',
        summary: '16 दिसंबर 1971 को भारतीय सशस्त्र बलों की निर्णायक विजय और वीर सैनिकों के शौर्य का स्मरण।',
        fullStory: 'प्रतिवर्ष 16 दिसंबर को विजय दिवस के रूप में 1971 के युद्ध में भारतीय सेना के अदम्य साहस और ऐतिहासिक विजय को याद किया जाता है, जिसके फलस्वरूप बांग्लादेश का उदय हुआ।'
      },
      mr: {
        title: 'विजय दिवस — १९७१ च्या ऐतिहासिक विजयाचे स्मरण',
        summary: '१६ डिसेंबर १९७१ रोजी भारतीय सशस्त्र दलांनी मिळवलेल्या निर्णायक विजयाचा आणि शौर्याचा स्मृतिदिन.',
        fullStory: 'दरवर्षी १६ डिसेंबर रोजी विजय दिवस साजरा करून १९७१ च्या युद्धातील भारतीय जवानांच्या पराक्रमाला आणि बलिदानाला अभिवादन केले जाते.'
      }
    },
    {
      id: 'hist-12-22',
      monthDay: '12-22',
      year: '1887',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'National Mathematics Day — Srinivasa Ramanujan',
        summary: 'Celebrating the birth anniversary of legendary Indian mathematician Srinivasa Ramanujan (1887–1920).',
        fullStory: 'Born on 22 December 1887 in Erode, Tamil Nadu, Srinivasa Ramanujan made extraordinary contributions to number theory, infinite series, and continued fractions. India celebrates his birthday as National Mathematics Day.'
      },
      hi: {
        title: 'राष्ट्रीय गणित दिवस — श्रीनिवास रामानुजन जयंती',
        summary: 'महान भारतीय गणितज्ञ श्रीनिवास रामानुजन (1887–1920) की जयंती पर राष्ट्रीय गणित दिवस मनाया जाता है।',
        fullStory: '22 दिसंबर 1887 को जन्मे श्रीनिवास रामानुजन ने संख्या सिद्धांत, अनंत श्रेणी और गणितीय विश्लेषण में अद्वितीय योगदान दिया। उनकी स्मृति में भारत में राष्ट्रीय गणित दिवस मनाया जाता है।'
      },
      mr: {
        title: 'राष्ट्रीय गणित दिन — श्रीनिवास रामानुजन जयंती',
        summary: 'थोर भारतीय गणितज्ञ श्रीनिवास रामानुजन (१८८७–१९२०) यांच्या जयंतीनिमित्त राष्ट्रीय गणित दिन साजरा होतो.',
        fullStory: '२२ डिसेंबर १८८७ रोजी जन्मलेल्या रामानुजन यांनी संख्याशास्त्र व गणितीय सूत्रांमध्ये जागतिक दर्जाचे योगदान दिले. त्यांच्या सन्मानार्थ भारतात राष्ट्रीय गणित दिन साजरा केला जातो.'
      }
    },
    {
      id: 'hist-01-12',
      monthDay: '01-12',
      year: '1863',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'National Youth Day — Swami Vivekananda Jayanti',
        summary: 'Commemorating the birth anniversary of philosopher and spiritual leader Swami Vivekananda.',
        fullStory: 'Born on 12 January 1863 in Kolkata, Swami Vivekananda introduced Vedanta and Indian philosophy to the world at the 1893 Parliament of the World’s Religions in Chicago. His teachings continue to inspire Indian youth.'
      },
      hi: {
        title: 'राष्ट्रीय युवा दिवस — स्वामी विवेकानंद जयंती',
        summary: 'महान दार्शनिक एवं युवा प्रेरणास्रोत स्वामी विवेकानंद की जयंती।',
        fullStory: '12 जनवरी 1863 को जन्मे स्वामी विवेकानंद ने शिकागो के विश्व धर्म सम्मेलन में भारतीय वेदांत और संस्कृति का गौरव बढ़ाया। उनका जन्मदिवस भारत में राष्ट्रीय युवा दिवस के रूप में मनाया जाता है।'
      },
      mr: {
        title: 'राष्ट्रीय युवा दिन — स्वामी विवेकानंद जयंती',
        summary: 'थोर विचारवंत व युवकांचे प्रेरणास्थान स्वामी विवेकानंद यांची जयंती.',
        fullStory: '१२ जानेवारी १८६३ रोजी जन्मलेल्या स्वामी विवेकानंदांनी शिकागो धर्म परिषदेत भारतीय तत्त्वज्ञानाची ओळख जगाला करून दिली. त्यांचा जन्मदिवस राष्ट्रीय युवा दिन म्हणून साजरा होतो.'
      }
    },
    {
      id: 'hist-01-26',
      monthDay: '01-26',
      year: '1950',
      category: 'indian-history',
      image: IMAGES.dussehra,
      en: {
        title: 'Republic Day of India',
        summary: 'On 26 January 1950, the Constitution of India came into effect, establishing India as a sovereign democratic republic.',
        fullStory: 'Following its adoption on 26 November 1949, the Constitution of India took force on 26 January 1950—honoring the 1930 Purna Swaraj declaration. Dr. Rajendra Prasad took office as India’s first President.'
      },
      hi: {
        title: 'भारत का गणतंत्र दिवस',
        summary: '26 जनवरी 1950 को भारतीय संविधान लागू हुआ और भारत एक संप्रभु लोकतांत्रिक गणराज्य बना।',
        fullStory: '26 जनवरी 1950 को भारत का संविधान प्रभावी हुआ। यह तिथि 1930 के पूर्ण स्वराज संकल्प के सम्मान में चुनी गई थी। डॉ. राजेंद्र प्रसाद भारत के प्रथम राष्ट्रपति बने।'
      },
      mr: {
        title: 'भारतीय प्रजासत्ताक दिन',
        summary: '२६ जानेवारी १९५० रोजी भारतीय राज्यघटना अमलात येऊन भारत सार्वभौम लोकशाही प्रजासत्ताक बनला.',
        fullStory: '२६ जानेवारी १९५० पासून भारतीय संविधानाची अंमलबजावणी सुरू झाली. डॉ. राजेंद्र प्रसाद यांनी भारताचे पहिले राष्ट्रपती म्हणून पदभार स्वीकारला.'
      }
    },
    {
      id: 'hist-02-19',
      monthDay: '02-19',
      year: '1630',
      category: 'personality',
      image: IMAGES.dussehra,
      en: {
        title: 'Chhatrapati Shivaji Maharaj Jayanti',
        summary: 'Birth anniversary of Chhatrapati Shivaji Maharaj, founder of Hindavi Swarajya and visionary administrator of Maharashtra.',
        fullStory: 'Born at Shivneri Fort on 19 February 1630, Chhatrapati Shivaji Maharaj established an exemplary administration grounded in welfare, maritime vision, and the Rajyabhishek Shaka calendar tradition.'
      },
      hi: {
        title: 'छत्रपति शिवाजी महाराज जयंती',
        summary: 'हिंदवी स्वराज्य के संस्थापक एवं कुशल प्रशासक छत्रपति शिवाजी महाराज की जयंती।',
        fullStory: '19 फ़रवरी 1630 को शिवनेरी दुर्ग पर जन्मे छत्रपति शिवाजी महाराज ने लोककल्याणकारी स्वराज्य, सुदृढ़ नौसेना और राज्याभिषेक शक की गौरवशाली परंपरा स्थापित की।'
      },
      mr: {
        title: 'छत्रपती शिवाजी महाराज जयंती',
        summary: 'हिंदवी स्वराज्याचे संस्थापक व लोककल्याणकारी राजे छत्रपती शिवाजी महाराज यांची जयंती.',
        fullStory: '१९ फेब्रुवारी १६३० रोजी शिवनेरी किल्ल्यावर जन्मलेल्या छत्रपती शिवाजी महाराजांनी रयतेचे राज्य, सुसज्ज आरमार आणि शिवराज्याभिषेक शकाची ऐतिहासिक परंपरा निर्माण केली.'
      }
    },
    {
      id: 'hist-02-28',
      monthDay: '02-28',
      year: '1928',
      category: 'culture',
      image: IMAGES.astronomy,
      en: {
        title: 'National Science Day — Discovery of the Raman Effect',
        summary: 'Commemorates Sir C. V. Raman’s 1928 discovery of the Raman Effect, which earned the 1930 Nobel Prize in Physics.',
        fullStory: 'On 28 February 1928, Indian physicist Sir Chandrasekhara Venkata Raman announced the discovery of inelastic light scattering—known as the Raman Effect—marking a landmark moment in Indian scientific research.'
      },
      hi: {
        title: 'राष्ट्रीय विज्ञान दिवस — रमन प्रभाव की खोज',
        summary: 'सर सी. वी. रमन द्वारा 28 फ़रवरी 1928 को रमन प्रभाव की ऐतिहासिक खोज का उत्सव।',
        fullStory: '28 फ़रवरी 1928 को महान भारतीय वैज्ञानिक सर सी. वी. रमन ने प्रकाश प्रकीर्णन के रमन प्रभाव की खोज की, जिसके लिए उन्हें 1930 में भौतिकी का नोबेल पुरस्कार प्राप्त हुआ।'
      },
      mr: {
        title: 'राष्ट्रीय विज्ञान दिन — रामन परिणामाचा शोध',
        summary: 'सर सी. व्ही. रामन यांनी २८ फेब्रुवारी १९२८ रोजी लावलेल्या रामन परिणामाच्या शोधाचे स्मरण.',
        fullStory: '२८ फेब्रुवारी १९२८ रोजी भारतीय शास्त्रज्ञ सर सी. व्ही. रामन यांनी रामन परिणाम जाहीर केला. या शोधासाठी त्यांना १९३० मध्ये भौतिकशास्त्राचे नोबेल पारितोषिक मिळाले.'
      }
    },
    {
      id: 'hist-04-14',
      monthDay: '04-14',
      year: '1891',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'Dr. B. R. Ambedkar Jayanti',
        summary: 'Celebrating the birth of Bharat Ratna Dr. Bhimrao Ramji Ambedkar, jurist, scholar, and champion of constitutional equality.',
        fullStory: 'Born on 14 April 1891 in Mhow, Dr. B. R. Ambedkar dedicated his life to social justice, education, economics, and drafting the Constitution of India.'
      },
      hi: {
        title: 'डॉ. भीमराव आंबेडकर जयंती',
        summary: 'संविधान निर्माता, अर्थशास्त्री और सामाजिक न्याय के पुरोधा डॉ. बी. आर. आंबेडकर का जन्मोत्सव।',
        fullStory: '14 अप्रैल 1891 को जन्मे डॉ. आंबेडकर ने शिक्षा, समानता और लोकतांत्रिक अधिकारों को संवैधानिक आधार प्रदान किया।'
      },
      mr: {
        title: 'डॉ. बाबासाहेब आंबेडकर जयंती',
        summary: 'भारतीय राज्यघटनेचे शिल्पकार व सामाजिक न्यायाचे प्रणेते डॉ. बाबासाहेब आंबेडकर यांची जयंती.',
        fullStory: '१४ एप्रिल १८९१ रोजी जन्मलेल्या डॉ. बाबासाहेब आंबेडकरांनी शिक्षण, समता आणि मानवी हक्कांसाठी ऐतिहासिक कार्य केले.'
      }
    },
    {
      id: 'hist-05-01',
      monthDay: '05-01',
      year: '1960',
      category: 'indian-history',
      image: IMAGES.dussehra,
      en: {
        title: 'Maharashtra Day (Maharashtra Din)',
        summary: 'Commemorating the formation of the state of Maharashtra on 1 May 1960, including Vidarbha and Nagpur.',
        fullStory: 'On 1 May 1960, the Bombay Reorganisation Act established the Marathi-speaking state of Maharashtra. Nagpur serves as the winter capital of Maharashtra and a historic hub of Vidarbha.'
      },
      hi: {
        title: 'महाराष्ट्र दिवस',
        summary: '1 मई 1960 को महाराष्ट्र राज्य की स्थापना का गौरवशाली उत्सव।',
        fullStory: '1 मई 1960 को महाराष्ट्र राज्य का गठन हुआ। विदर्भ का प्रमुख केंद्र नागपुर महाराष्ट्र की शीतकालीन राजधानी और सांस्कृतिक धरोहर का महत्वपूर्ण नगर है।'
      },
      mr: {
        title: 'महाराष्ट्र दिन',
        summary: '१ मे १९६० रोजी संयुक्त महाराष्ट्र राज्याच्या स्थापनेचा गौरवदिन.',
        fullStory: '१ मे १९६० रोजी मराठी भाषिक महाराष्ट्र राज्याची स्थापना झाली. विदर्भाचे केंद्र असलेले नागपूर हे महाराष्ट्राची उपराजधानी म्हणून ओळखले जाते.'
      }
    },
    {
      id: 'hist-06-21',
      monthDay: '06-21',
      year: '2015',
      category: 'observance',
      image: IMAGES.sankranti,
      en: {
        title: 'International Day of Yoga & Summer Solstice',
        summary: 'Recognized by the United Nations to celebrate India’s timeless discipline of physical, mental, and spiritual well-being.',
        fullStory: 'Proposed by India and adopted by the UN General Assembly, 21 June—the longest day of the year in the Northern Hemisphere (Dakshinayan transition)—is observed globally as International Day of Yoga.'
      },
      hi: {
        title: 'अंतर्राष्ट्रीय योग दिवस एवं ग्रीष्म अयनांत',
        summary: 'भारत की प्राचीन योग परंपरा को समर्पित वैश्विक स्वास्थ्य एवं संतुलन दिवस।',
        fullStory: 'उत्तरी गोलार्ध के सबसे बड़े दिन 21 जून को संयुक्त राष्ट्र द्वारा अंतर्राष्ट्रीय योग दिवस के रूप में मान्यता दी गई है।'
      },
      mr: {
        title: 'आंतरराष्ट्रीय योग दिन व उन्हाळी अयनदिन',
        summary: 'भारताच्या प्राचीन योग परंपरेचा आणि आरोग्यदायी जीवनशैलीचा जागतिक सन्मान.',
        fullStory: 'उत्तर गोलार्धातील सर्वात मोठ्या दिवशी २१ जून रोजी जगभरात आंतरराष्ट्रीय योग दिन साजरा केला जातो.'
      }
    },
    {
      id: 'hist-08-12',
      monthDay: '08-12',
      year: '1919',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'Dr. Vikram Sarabhai Birth Anniversary',
        summary: 'Remembering the father of the Indian Space Programme and visionary behind ISRO.',
        fullStory: 'Born on 12 August 1919, physicist Dr. Vikram Sarabhai founded the Physical Research Laboratory and spearheaded India’s space research journey, proving space technology could serve everyday citizens.'
      },
      hi: {
        title: 'डॉ. विक्रम साराभाई जयंती',
        summary: 'भारतीय अंतरिक्ष कार्यक्रम के जनक और इसरो के संस्थापक डॉ. विक्रम साराभाई का स्मरण।',
        fullStory: '12 अगस्त 1919 को जन्मे डॉ. विक्रम साराभाई ने भारत के अंतरिक्ष विज्ञान और उपग्रह अनुसंधान की नींव रखी।'
      },
      mr: {
        title: 'डॉ. विक्रम साराभाई जयंती',
        summary: 'भारतीय अंतराळ कार्यक्रमाचे जनक डॉ. विक्रम साराभाई यांची जयंती.',
        fullStory: '१२ ऑगस्ट १९१९ रोजी जन्मलेल्या डॉ. विक्रम साराभाईंनी भारताच्या अंतराळ संशोधनाचा पाया रचला.'
      }
    },
    {
      id: 'hist-08-15',
      monthDay: '08-15',
      year: '1947',
      category: 'indian-history',
      image: IMAGES.dussehra,
      en: {
        title: 'Independence Day of India',
        summary: 'India attained independence on 15 August 1947, honoring generations of freedom fighters.',
        fullStory: 'At the stroke of midnight on 15 August 1947, India awoke to freedom and sovereignty. The day is celebrated nationwide with flag hoisting, cultural programs, and remembrance of freedom struggles.'
      },
      hi: {
        title: 'भारत का स्वतंत्रता दिवस',
        summary: '15 अगस्त 1947 को भारत स्वतंत्र हुआ और असंख्य स्वतंत्रता सेनानियों का स्वप्न साकार हुआ।',
        fullStory: '15 अगस्त 1947 को भारत ने ब्रिटिश शासन से स्वतंत्रता प्राप्त की। यह दिन राष्ट्रप्रेम और स्वतंत्रता सेनानियों के बलिदान के सम्मान का पर्व है।'
      },
      mr: {
        title: 'भारतीय स्वातंत्र्य दिन',
        summary: '१५ ऑगस्ट १९४७ रोजी भारताला स्वातंत्र्य मिळाले आणि स्वातंत्र्यसैनिकांचे स्वप्न साकार झाले.',
        fullStory: '१५ ऑगस्ट १९४७ रोजी भारत स्वतंत्र झाला. देशभरात ध्वजारोहण व देशभक्तीपर कार्यक्रमांनी हा दिन साजरा केला जातो.'
      }
    },
    {
      id: 'hist-09-05',
      monthDay: '09-05',
      year: '1888',
      category: 'observance',
      image: IMAGES.astronomy,
      en: {
        title: 'Teachers’ Day — Dr. Sarvepalli Radhakrishnan',
        summary: 'Honoring educators across India on the birth anniversary of scholar and former President Dr. S. Radhakrishnan.',
        fullStory: 'Born on 5 September 1888, philosopher-statesman Dr. Sarvepalli Radhakrishnan requested that his birthday be observed as Teachers’ Day to recognize the contribution of teachers in building society.'
      },
      hi: {
        title: 'शिक्षक दिवस — डॉ. सर्वपल्ली राधाकृष्णन जयंती',
        summary: 'महान दार्शनिक एवं पूर्व राष्ट्रपति डॉ. सर्वपल्ली राधाकृष्णन की जयंती पर शिक्षकों को सम्मान।',
        fullStory: '5 सितंबर 1888 को जन्मे डॉ. राधाकृष्णन के सम्मान में भारत में प्रतिवर्ष शिक्षक दिवस मनाया जाता है।'
      },
      mr: {
        title: 'शिक्षक दिन — डॉ. सर्वपल्ली राधाकृष्णन जयंती',
        summary: 'थोर तत्त्वज्ञ व माजी राष्ट्रपती डॉ. सर्वपल्ली राधाकृष्णन यांच्या जयंतीनिमित्त शिक्षकांचा सन्मान.',
        fullStory: '५ सप्टेंबर १८८८ रोजी जन्मलेल्या डॉ. राधाकृष्णन यांच्या सन्मानार्थ भारतात शिक्षक दिन साजरा केला जातो.'
      }
    },
    {
      id: 'hist-10-02',
      monthDay: '10-02',
      year: '1869',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'Gandhi Jayanti & Lal Bahadur Shastri Jayanti',
        summary: 'Remembering Mahatma Gandhi (1869) and former Prime Minister Lal Bahadur Shastri (1904) on International Day of Non-Violence.',
        fullStory: '2 October honors the birth anniversaries of Mahatma Gandhi, leader of India’s non-violent independence movement, and Lal Bahadur Shastri, remembered for his integrity and slogan "Jai Jawan, Jai Kisan."'
      },
      hi: {
        title: 'गांधी जयंती एवं लाल बहादुर शास्त्री जयंती',
        summary: 'राष्ट्रपिता महात्मा गांधी (1869) और पूर्व प्रधानमंत्री लाल बहादुर शास्त्री (1904) का पावन स्मरण।',
        fullStory: '2 अक्टूबर को सत्य व अहिंसा के प्रणेता महात्मा गांधी और "जय जवान, जय किसान" का संदेश देने वाले लाल बहादुर शास्त्री की जयंती मनाई जाती है।'
      },
      mr: {
        title: 'गांधी जयंती व लालबहादूर शास्त्री जयंती',
        summary: 'राष्ट्रपिता महात्मा गांधी (१८६९) आणि माजी पंतप्रधान लालबहादूर शास्त्री (१९०४) यांची जयंती.',
        fullStory: '२ ऑक्टोबर रोजी सत्य व अहिंसेचे मार्गदर्शक महात्मा गांधी आणि "जय जवान, जय किसान" चा नारा देणारे लालबहादूर शास्त्री यांना वंदन केले जाते.'
      }
    },
    {
      id: 'hist-10-15',
      monthDay: '10-15',
      year: '1931',
      category: 'personality',
      image: IMAGES.astronomy,
      en: {
        title: 'World Students’ Day — Dr. A. P. J. Abdul Kalam',
        summary: 'Celebrating the birth anniversary of aerospace scientist and People’s President Dr. A. P. J. Abdul Kalam.',
        fullStory: 'Born on 15 October 1931 in Rameswaram, Dr. Avul Pakir Jainulabdeen Abdul Kalam led India’s missile and space launch programs and inspired millions of students to dream with discipline.'
      },
      hi: {
        title: 'विश्व छात्र दिवस — डॉ. ए. पी. जे. अब्दुल कलाम जयंती',
        summary: 'मिसाइल मैन और जन-राष्ट्रपति डॉ. ए. पी. जे. अब्दुल कलाम की जयंती।',
        fullStory: '15 अक्टूबर 1931 को रामेश्वरम में जन्मे डॉ. कलाम ने भारतीय अंतरिक्ष व रक्षा विज्ञान को नई ऊँचाई दी और विद्यार्थियों को सदैव बड़े सपने देखने की प्रेरणा दी।'
      },
      mr: {
        title: 'जागतिक विद्यार्थी दिन — डॉ. ए. पी. जे. अब्दुल कलाम जयंती',
        summary: 'मिसाईल मॅन आणि लोकराष्ट्रपती डॉ. ए. पी. जे. अब्दुल कलाम यांची जयंती.',
        fullStory: '१५ ऑक्टोबर १९३१ रोजी जन्मलेल्या डॉ. कलाम यांनी भारतीय अंतराळ व संरक्षण विज्ञानाला नवी दिशा दिली आणि विद्यार्थ्यांना प्रेरणा दिली.'
      }
    },
    {
      id: 'hist-11-26',
      monthDay: '11-26',
      year: '1949',
      category: 'indian-history',
      image: IMAGES.astronomy,
      en: {
        title: 'Constitution Day of India (Samvidhan Diwas)',
        summary: 'On 26 November 1949, the Constituent Assembly formally adopted the Constitution of India.',
        fullStory: 'Observed as Samvidhan Diwas, 26 November celebrates the adoption of India’s Constitution in 1949, affirming justice, liberty, equality, and fraternity for every citizen.'
      },
      hi: {
        title: 'संविधान दिवस (भारत)',
        summary: '26 नवंबर 1949 को संविधान सभा ने भारत के संविधान को औपचारिक रूप से अंगीकृत किया।',
        fullStory: '26 नवंबर को संविधान दिवस के रूप में मनाते हुए नागरिकों के मौलिक अधिकारों, कर्तव्यों और लोकतांत्रिक मूल्यों के प्रति सम्मान प्रकट किया जाता है।'
      },
      mr: {
        title: 'भारतीय संविधान दिन',
        summary: '२६ नोव्हेंबर १९४९ रोजी संविधान सभेने भारतीय राज्यघटना औपचारिकरीत्या स्वीकारली.',
        fullStory: '२६ नोव्हेंबर हा दिवस संविधान दिन म्हणून साजरा करून न्याय, स्वातंत्र्य, समता आणि बंधुता या संवैधानिक मूल्यांचा सन्मान केला जातो.'
      }
    }
  ];

  /**
   * Monthly heritage chronicles used transparently when a specific MM-DD does
   * not have an exact date record in HISTORICAL_STORIES.
   */
  const MONTHLY_CHRONICLES = [
    {
      month: 1,
      year: 'Classic Era',
      category: 'culture',
      image: IMAGES.sankranti,
      en: {
        title: 'Uttarayan & Ancient Indian Solar Timekeeping',
        summary: 'January marks the Makara Sankranti solar transition, studied closely by ancient Indian astronomers from Aryabhata to Bhaskara II.',
        fullStory: 'Classical Siddhanta texts tracked the Sun’s northward course (Uttarayan) to align seasonal harvests, festivals, and civil calendars across India.'
      },
      hi: {
        title: 'उत्तरायण एवं प्राचीन भारतीय सौर कालगणना',
        summary: 'जनवरी में सूर्य का उत्तरायण काल भारतीय खगोलशास्त्रियों आर्यभट्ट और भास्कराचार्य के अध्ययन का महत्वपूर्ण विषय रहा।',
        fullStory: 'सिद्धांत ग्रंथों में सूर्य की गति और ऋतु परिवर्तन के आधार पर सटीक पंचांग और कृषि-संस्कृति का समन्वय किया गया।'
      },
      mr: {
        title: 'उत्तरायण आणि प्राचीन भारतीय सौर कालगणना',
        summary: 'जानेवारीतील सूर्याचे उत्तरायण आर्यभट्ट व भास्कराचार्य यांच्या खगोलशास्त्रीय अभ्यासाचा मुख्य विषय होता.',
        fullStory: 'सिद्धांत ग्रंथांतून सूर्याची गती व ऋतुचक्राचा अचूक मेळ साधत भारतीय पंचांग परंपरा विकसित झाली.'
      }
    },
    {
      month: 2,
      year: '17th Century',
      category: 'culture',
      image: IMAGES.astronomy,
      en: {
        title: 'Maharashtra’s Historical Calendar & Fort Heritage',
        summary: 'February celebrates Vidarbha and Sahyadri cultural legacies alongside India’s scientific achievements.',
        fullStory: 'From historic administrative calendars in Maharashtra to modern scientific breakthroughs like the Raman Effect, February holds deep cultural and scientific pride.'
      },
      hi: {
        title: 'महाराष्ट्र की ऐतिहासिक धरोहर एवं विज्ञान परंपरा',
        summary: 'फ़रवरी माह महाराष्ट्र की गौरवशाली ऐतिहासिक परंपरा और भारतीय विज्ञान की उपलब्धियों का संगम है।',
        fullStory: 'प्राचीन प्रशासनिक कालगणना से लेकर आधुनिक वैज्ञानिक अनुसंधान तक यह माह ज्ञान और पराक्रम का संदेश देता है।'
      },
      mr: {
        title: 'महाराष्ट्राचा ऐतिहासिक वारसा आणि विज्ञान परंपरा',
        summary: 'फेब्रुवारी महिना महाराष्ट्राचा ऐतिहासिक गौरव आणि भारतीय विज्ञान यशाचा संगम आहे.',
        fullStory: 'ऐतिहासिक राज्याभिषेक शक ते आधुनिक वैज्ञानिक संशोधनापर्यंत हा महिना प्रेरणादायी ठरतो.'
      }
    },
    {
      month: 3,
      year: 'Spring Heritage',
      category: 'culture',
      image: IMAGES.holi,
      en: {
        title: 'Vernal Equinox & Chaitra New Year Traditions',
        summary: 'March welcomes the Vernal Equinox and India’s lunisolar new year observances like Gudi Padwa and Ugadi.',
        fullStory: 'Indian astronomical calendars align lunar months with the solar year through Adhika Masa (intercalary months), keeping spring festivals synchronized with nature.'
      },
      hi: {
        title: 'वसंत विषुव एवं चैत्र नववर्ष की परंपरा',
        summary: 'मार्च माह वसंत ऋतु और भारतीय चांद्र-सौर नववर्ष गुड़ी पड़वा व उगादि का स्वागत करता है।',
        fullStory: 'भारतीय पंचांग अधिक मास की वैज्ञानिक व्यवस्था से चंद्र और सौर वर्ष का संतुलन बनाए रखता है।'
      },
      mr: {
        title: 'वसंत संपात व चैत्र नववर्षाची परंपरा',
        summary: 'मार्च महिना वसंत ऋतू आणि गुढीपाडवा यांसारख्या भारतीय नववर्षाचे स्वागत करतो.',
        fullStory: 'भारतीय पंचांगात अधिक मासाच्या शास्त्रशुद्ध पद्धतीने चांद्र व सौर वर्षाचा सुंदर समतोल राखला जातो.'
      }
    },
    {
      month: 4,
      year: 'Heritage Note',
      category: 'culture',
      image: IMAGES.dussehra,
      en: {
        title: 'Indian Classical Astronomy & Observatory Legacy',
        summary: 'April recalls the precision of Indian Siddhanta calculations and regional solar new years across the subcontinent.',
        fullStory: 'Across India, April hosts harvest new year traditions such as Baisakhi, Vishu, Puthandu, and Bohag Bihu, anchored by the Sun’s entry into Mesha Rashi.'
      },
      hi: {
        title: 'भारतीय खगोल परंपरा एवं मेष संक्रांति पर्व',
        summary: 'अप्रैल में सूर्य के मेष राशि प्रवेश के साथ बैसाखी, विशु और बिहू जैसे सौर नववर्ष मनाए जाते हैं।',
        fullStory: 'भारत के विभिन्न क्षेत्रों में सौर पंचांग के अनुसार कृषि और नववर्ष उत्सव एक साथ मनाए जाते हैं।'
      },
      mr: {
        title: 'भारतीय खगोलशास्त्र व मेष संक्रांतीची परंपरा',
        summary: 'एप्रिलमध्ये सूर्याच्या मेष राशी प्रवेशासह देशभरात विविध सौर नववर्ष उत्सव साजरे होतात.',
        fullStory: 'बैसाखी, विशू, बिहू यांसारखे सण भारतीय सौर कालगणनेची समृद्धी दर्शवतात.'
      }
    },
    {
      month: 5,
      year: '1960',
      category: 'indian-history',
      image: IMAGES.dussehra,
      en: {
        title: 'Nagpur & Vidarbha Cultural Milestones',
        summary: 'May celebrates Maharashtra’s statehood and the rich literary, architectural, and educational heritage of Nagpur.',
        fullStory: 'Known as the Zero Mile Center of India, Nagpur sits near the geographical heart of the country (21.1458°N, 79.0882°E), making it a natural reference point for Indian Standard Time and regional Panchang.'
      },
      hi: {
        title: 'नागपुर एवं विदर्भ की सांस्कृतिक पहचान',
        summary: 'मई माह महाराष्ट्र स्थापना और भारत के भौगोलिक केंद्र नागपुर की शैक्षणिक व सांस्कृतिक परंपरा का प्रतीक है।',
        fullStory: 'ज़ीरो माइल नगर के रूप में प्रसिद्ध नागपुर (21.1458° उ., 79.0882° पू.) भारत के मध्य में स्थित होने के कारण पंचांग गणना का उत्कृष्ट केंद्र है।'
      },
      mr: {
        title: 'नागपूर आणि विदर्भाचा सांस्कृतिक वारसा',
        summary: 'मे महिना महाराष्ट्र दिन आणि भारताच्या मध्यवर्ती झिरो माईल नागपूर शहराच्या वारशाचा गौरव करतो.',
        fullStory: 'भारताच्या मध्यभागी (21.1458° उ., 79.0882° पू.) वसलेले नागपूर शहर सांस्कृतिक, शैक्षणिक आणि पंचांग परंपरेचे महत्त्वाचे केंद्र आहे.'
      }
    },
    {
      month: 6,
      year: 'Solstice Era',
      category: 'culture',
      image: IMAGES.sankranti,
      en: {
        title: 'Monsoon Arrival & Dakshinayan Astronomy',
        summary: 'June marks the Summer Solstice and the beginning of the monsoon agricultural calendar across central India.',
        fullStory: 'Traditional farmers in Vidarbha and Maharashtra observe Mrigashira Nakshatra in June to anticipate the onset of monsoon rains.'
      },
      hi: {
        title: 'मृग नक्षत्र एवं मानसून की कृषि परंपरा',
        summary: 'जून में ग्रीष्म अयनांत और मृगशीर्ष नक्षत्र के साथ मध्य भारत में मानसून कृषि ऋतु का आरंभ होता है।',
        fullStory: 'विदर्भ और महाराष्ट्र की पारंपरिक कृषि गणना में नक्षत्रों के अनुसार वर्षा और बुवाई का अनुमान लगाया जाता रहा है।'
      },
      mr: {
        title: 'मृग नक्षत्र आणि मान्सूनची कृषी परंपरा',
        summary: 'जूनमधील मृग नक्षत्रापासून विदर्भ व महाराष्ट्रात पावसाळी शेतीच्या हंगामाला सुरुवात होते.',
        fullStory: 'पारंपरिक पंचांगातील नक्षत्र गणना ही भारतीय शेतकऱ्यांसाठी ऋतुमानाचा मार्गदर्शक ठरली आहे.'
      }
    },
    {
      month: 7,
      year: 'Classical Heritage',
      category: 'culture',
      image: IMAGES.astronomy,
      en: {
        title: 'Ashadha, Wari & Guru-Shishya Tradition',
        summary: 'July reflects the spiritual devotion of Ashadhi Ekadashi Wari in Maharashtra and the timeless Guru-Shishya tradition.',
        fullStory: 'From Sant Dnyaneshwar and Sant Tukaram’s literary legacy to Guru Purnima, the Ashadha month celebrates devotion, poetry, and learning.'
      },
      hi: {
        title: 'आषाढ़ी वारी एवं गुरु-शिष्य परंपरा',
        summary: 'जुलाई माह महाराष्ट्र की पावन आषाढ़ी वारी और ज्ञान की गुरु-शिष्य परंपरा को समर्पित है।',
        fullStory: 'संत ज्ञानेश्वर और संत तुकाराम की भक्ति-काव्य परंपरा तथा गुरु पूर्णिमा इस माह को विशेष बनाती है।'
      },
      mr: {
        title: 'आषाढी वारी व गुरु-शिष्य परंपरा',
        summary: 'जुलै महिना महाराष्ट्रातील पावन आषाढी वारी आणि गुरु-शिष्य ज्ञानपरंपरेचे दर्शन घडवतो.',
        fullStory: 'संत ज्ञानेश्वर व संत तुकाराम महाराजांची वारी परंपरा आणि गुरुपौर्णिमा हा महिना भक्तिमय बनवतात.'
      }
    },
    {
      month: 8,
      year: '1947',
      category: 'indian-history',
      image: IMAGES.ganesh,
      en: {
        title: 'Shravana Heritage & India’s Freedom Legacy',
        summary: 'August brings together India’s Independence milestones, space pioneers, and the festive Shravana calendar.',
        fullStory: 'With Independence Day, Dr. Vikram Sarabhai’s legacy, and Shravana festivals, August showcases India’s civic and cultural vitality.'
      },
      hi: {
        title: 'श्रावण संस्कृति एवं भारत की स्वतंत्रता गाथा',
        summary: 'अगस्त माह भारत की स्वतंत्रता, अंतरिक्ष विज्ञान और पावन श्रावण उत्सवों का संगम है।',
        fullStory: 'स्वतंत्रता दिवस और श्रावण के पारंपरिक पर्व इस महीने को गौरव और उल्लास से भर देते हैं।'
      },
      mr: {
        title: 'श्रावण संस्कृती व भारतीय स्वातंत्र्याचा वारसा',
        summary: 'ऑगस्ट महिना भारतीय स्वातंत्र्य, अंतराळ संशोधन आणि मंगलमय श्रावण सणांचा संगम आहे.',
        fullStory: 'स्वातंत्र्यदिन आणि श्रावणातील सण-उत्सव या महिन्याला विशेष सांस्कृतिक रंग देतात.'
      }
    },
    {
      month: 9,
      year: '1893',
      category: 'culture',
      image: IMAGES.ganesh,
      en: {
        title: 'Sarvajanik Ganeshotsav & Teachers’ Legacy',
        summary: 'September honors Lokmanya Tilak’s unifying Sarvajanik Ganeshotsav tradition and India’s educational ideals.',
        fullStory: 'Beginning in 1893 in Maharashtra, community Ganeshotsav fostered social unity, classical music, and civic dialogue alongside Teachers’ Day reflections.'
      },
      hi: {
        title: 'सार्वजनिक गणेशोत्सव एवं शिक्षा परंपरा',
        summary: 'सितंबर माह लोकमान्य तिलक द्वारा आरंभ सार्वजनिक गणेशोत्सव और शिक्षक सम्मान की परंपरा का प्रतीक है।',
        fullStory: '1893 से महाराष्ट्र में आरंभ सार्वजनिक गणेशोत्सव ने सामाजिक एकता, कला और सांस्कृतिक जागरण को नई दिशा दी।'
      },
      mr: {
        title: 'सार्वजनिक गणेशोत्सव व शिक्षण परंपरा',
        summary: 'सप्टेंबर महिना लोकमान्य टिळकांनी सुरू केलेल्या सार्वजनिक गणेशोत्सवाचा आणि शिक्षकांच्या सन्मानाचा आहे.',
        fullStory: '१८९३ मध्ये महाराष्ट्रात सुरू झालेल्या सार्वजनिक गणेशोत्सवाने सामाजिक ऐक्य व सांस्कृतिक चळवळीला बळ दिले.'
      }
    },
    {
      month: 10,
      year: 'Heritage Archive',
      category: 'culture',
      image: IMAGES.dussehra,
      en: {
        title: 'Sharad Season, Ashwin Festivals & Nation Builders',
        summary: 'October celebrates Mahatma Gandhi, Dr. A. P. J. Abdul Kalam, and the autumn splendor of Navratri and Vijayadashami.',
        fullStory: 'Clear Sharad skies, festive marigold torans, and remembrance of India’s visionary thinkers define October’s cultural rhythm.'
      },
      hi: {
        title: 'शरद ऋतु, आश्विन उत्सव एवं राष्ट्र निर्माताओं का स्मरण',
        summary: 'अक्टूबर माह महात्मा गांधी, डॉ. अब्दुल कलाम और नवरात्रि-विजयादशमी के पावन पर्वों का संगम है।',
        fullStory: 'शरद ऋतु का स्वच्छ आकाश और सांस्कृतिक उत्सव इस माह को प्रेरणादायी बनाते हैं।'
      },
      mr: {
        title: 'शरद ऋतू, आश्विन उत्सव व राष्ट्रनिर्मात्यांचे स्मरण',
        summary: 'ऑक्टोबर महिना महात्मा गांधी, डॉ. कलाम तसेच नवरात्र आणि दसऱ्याच्या मांगल्याने भारलेला असतो.',
        fullStory: 'शरद ऋतूतील प्रसन्न वातावरण आणि पारंपरिक उत्सव या महिन्याची सांस्कृतिक श्रीमंती वाढवतात.'
      }
    },
    {
      month: 11,
      year: '1949',
      category: 'indian-history',
      image: IMAGES.diwali,
      en: {
        title: 'Festival of Lights & India’s Constitutional Heritage',
        summary: 'November connects the warmth of Kartik lamps with the historic adoption of India’s Constitution on 26 November 1949.',
        fullStory: 'From Diwali celebrations to Samvidhan Diwas, November bridges ancient cultural light with modern democratic values.'
      },
      hi: {
        title: 'दीपोत्सव एवं भारतीय संविधान की धरोहर',
        summary: 'नवंबर माह कार्तिक के दीपों और 26 नवंबर 1949 को भारतीय संविधान अंगीकरण की ऐतिहासिक स्मृति को जोड़ता है।',
        fullStory: 'दीपावली के प्रकाश से लेकर संविधान दिवस तक यह माह संस्कृति और लोकतंत्र दोनों का उत्सव है।'
      },
      mr: {
        title: 'दीपोत्सव आणि भारतीय संविधानाचा वारसा',
        summary: 'नोव्हेंबर महिना कार्तिक दीपोत्सव आणि २६ नोव्हेंबर १९४९ च्या संविधान स्वीकृतीचा संगम आहे.',
        fullStory: 'दिवाळीचा प्रकाश आणि संविधान दिन यामुळे हा महिना सांस्कृतिक व लोकशाही मूल्यांचा गौरव करतो.'
      }
    },
    {
      month: 12,
      year: 'Classical Era',
      category: 'culture',
      image: IMAGES.astronomy,
      en: {
        title: 'Indian Astronomy & Panchang Scholarship',
        summary: 'December celebrates India’s rich heritage of mathematical astronomy, from classical Siddhanta Panchangs to Srinivasa Ramanujan.',
        fullStory: 'Across centuries, scholars in Maharashtra and central India refined lunar-solar calendar calculations, bridging classical Sanskrit astronomy with civic timekeeping and modern mathematics.'
      },
      hi: {
        title: 'भारतीय खगोलशास्त्र एवं पंचांग गणना की धरोहर',
        summary: 'दिसंबर माह प्राचीन सिद्धांत पंचांग से लेकर श्रीनिवास रामानुजन तक भारत की गणितीय-खगोलीय परंपरा का स्मरण करता है।',
        fullStory: 'महाराष्ट्र और मध्य भारत के विद्वानों ने सदियों तक चांद्र-सौर कालगणना को परिष्कृत कर समय मापन को विज्ञान और संस्कृति से जोड़ा।'
      },
      mr: {
        title: 'भारतीय खगोलशास्त्र व पंचांग गणनेचा वारसा',
        summary: 'डिसेंबर महिना प्राचीन सिद्धांत पंचांगापासून श्रीनिवास रामानुजन यांच्यापर्यंतच्या गणिती-खगोलीय परंपरेचा सन्मान करतो.',
        fullStory: 'महाराष्ट्र आणि मध्य भारतातील विद्वानांनी शतकानुशतके चांद्र-सौर कालगणना समृद्ध करून विज्ञान आणि संस्कृतीचा संगम साधला.'
      }
    }
  ];

  /* --------------------------------------------------------------------------
   * 6. STARTER SAMPLE PERSONAL EVENTS (Seeded relative to user's current date)
   * -------------------------------------------------------------------------- */
  function createStarterEvents(todayDate) {
    function formatOffset(daysOffset) {
      const d = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + daysOffset);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    }

    return [
      {
        id: 'seed-1',
        title: 'Evening Aarti & Reading',
        date: formatOffset(0),
        time: '18:30',
        category: 'Family',
        reminder: '30m',
        description: 'Daily evening lamp lighting and 20 minutes of quiet reading.'
      },
      {
        id: 'seed-2',
        title: 'College Project Viva Preparation',
        date: formatOffset(2),
        time: '11:00',
        category: 'Education',
        reminder: '1h',
        description: 'Review Nagpur Panchang math, Local Storage flow, and demo walkthrough.'
      },
      {
        id: 'seed-3',
        title: 'Weekly Team & Family Check-in',
        date: formatOffset(5),
        time: '17:00',
        category: 'Personal',
        reminder: '1d',
        description: 'Plan upcoming week tasks and festival preparations.'
      }
    ];
  }

  /* --------------------------------------------------------------------------
   * EXPORT TO GLOBAL NAMESPACE (and CommonJS/ESM interop for unit tests)
   * -------------------------------------------------------------------------- */
  const CalendarData = {
    IMAGES: IMAGES,
    TRANSLATIONS: TRANSLATIONS,
    PANCHANG_TERMS: PANCHANG_TERMS,
    VERIFIED_FESTIVAL_YEARS: VERIFIED_FESTIVAL_YEARS,
    FESTIVALS: FESTIVALS,
    HISTORICAL_STORIES: HISTORICAL_STORIES,
    MONTHLY_CHRONICLES: MONTHLY_CHRONICLES,
    createStarterEvents: createStarterEvents
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CalendarData;
  }
  if (global) {
    global.CalendarData = CalendarData;
  }
})(typeof window !== 'undefined' ? window : globalThis);
