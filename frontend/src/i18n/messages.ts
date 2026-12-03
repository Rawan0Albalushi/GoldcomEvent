export type Lang = "ar" | "en";

export type ShariaTopicId = "possession" | "allocation" | "zakat" | "storage" | "sale";

export type ShariaAnswer = {
  question: string;
  answer: string;
};

export type Messages = {
  brand: string;
  skip: string;
  language: string;
  fullscreen: string;
  exitFullscreen: string;
  home: string;
  backHome: string;
  disclaimer: string;
  unavailable: string;
  retry: string;
  loading: string;
  idle: string;
  stay: string;
  homePage: {
    experiences: string;
    kicker: string;
    headline: string;
    intro: string;
    bar: string;
    choose: string;
    maze: string;
    mazeLead: string;
    journey: string;
    journeyLead: string;
    invest: string;
    investLead: string;
    prices: string;
    buy: string;
    sell: string;
    karat: string;
    perGram: string;
    refresh: string;
    unitSecond: string;
    unitTwoSeconds: string;
    unitSeconds: string;
    updated: string;
    source: string;
    download: string;
    ios: string;
    android: string;
    qr: string;
    knowledge: string;
    knowledgeLead: string;
    winners: string;
    close: string;
  };
  sharia: {
    title: string;
    lead: string;
    topicsLabel: string;
    topics: Record<ShariaTopicId, string>;
    entries: Record<ShariaTopicId, ShariaAnswer[]>;
  };
  maze: {
    title: string;
    lead: string;
    name: string;
    phone: string;
    marketing: string;
    start: string;
    nameError: string;
    phoneError: string;
    steps: string;
    hint: string;
    move: string;
    up: string;
    down: string;
    left: string;
    right: string;
    elapsed: string;
    remaining: string;
    won: string;
    lost: string;
    rank: string;
    of: string;
    noRank: string;
    board: string;
    already: string;
    previous: string;
    playing: string;
    gateLead: string;
    cancel: string;
    stop: string;
    stopTitle: string;
    stopBody: string;
    keep: string;
    stopNow: string;
    leaveTitle: string;
    leaveBody: string;
    leaveNow: string;
    stopped: string;
    emptyBoard: string;
  };
  journey: {
    title: string;
    lead: string;
    goal: string;
    goals: { savings: string; gift: string; wedding: string; children: string };
    measure: string;
    money: string;
    grams: string;
    monthlyMoney: string;
    monthlyGrams: string;
    duration: string;
    monthUnit: string;
    totalMoney: string;
    totalGold: string;
    perMonth: string;
    bars: string;
    after: string;
    play: string;
    pause: string;
    gramUnit: string;
  };
  invest: {
    title: string;
    lead: string;
    who: string;
    me: string;
    child: string;
    childName: string;
    childPlaceholder: string;
    start: string;
    startMonth: string;
    startYear: string;
    grams: string;
    note: string;
    estimated: string;
    capped: string;
    story: string;
    ownerMe: string;
    ownerChild: string;
    ownerNamed: string;
    worthToday: string;
    profit: string;
    loss: string;
    roi: string;
    months: string;
    totalGold: string;
    totalPaid: string;
    gramUnit: string;
    chartTitle: string;
    seriesValue: string;
    seriesPaid: string;
    chartSummary: string;
    tableTitle: string;
    year: string;
    yearGrams: string;
    yearPaid: string;
    yearValue: string;
    tooltipValue: string;
    tooltipPaid: string;
  };
  admin: {
    loginTitle: string;
    email: string;
    password: string;
    signIn: string;
    invalid: string;
    signOut: string;
    nav: string;
    dashboard: string;
    participants: string;
    game: string;
    prices: string;
    content: string;
    settings: string;
    visitors: string;
    views: string;
    mazeFinished: string;
    mazeWon: string;
    journeyUses: string;
    investUses: string;
    marketingOptIn: string;
    search: string;
    export: string;
    name: string;
    phone: string;
    marketing: string;
    started: string;
    finished: string;
    steps: string;
    time: string;
    result: string;
    rank: string;
    won: string;
    lost: string;
    open: string;
    yes: string;
    no: string;
    empty: string;
    page: string;
    prev: string;
    next: string;
    cols: string;
    rows: string;
    timeLimit: string;
    oneAttempt: string;
    save: string;
    saved: string;
    live: string;
    history: string;
    addMonth: string;
    year: string;
    month: string;
    ask: string;
    source: string;
    manual: string;
    remove: string;
    aboutAr: string;
    aboutEn: string;
    appUrl: string;
    iosUrl: string;
    androidUrl: string;
    logo: string;
    idleSeconds: string;
    languages: string;
    defaultLang: string;
    showPrices: string;
    showQr: string;
    layout: string;
    layoutAuto: string;
    layoutWide: string;
    layoutTall: string;
    privacyAr: string;
    privacyEn: string;
    admins: string;
    addAdmin: string;
    newPassword: string;
    passwordOptional: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
    currentList: string;
    deletedList: string;
    deletedAt: string;
    participatedAt: string;
  };
};

export const messages: Record<Lang, Messages> = {
  ar: {
    brand: "جولدكم",
    skip: "تخطي إلى المحتوى",
    language: "اللغة",
    fullscreen: "ملء الشاشة",
    exitFullscreen: "الخروج من ملء الشاشة",
    home: "الرئيسية",
    backHome: "العودة للرئيسية",
    disclaimer: "الأرقام للعرض في الجناح، وليست نصيحة استثمارية.",
    unavailable: "تعذر تحميل البيانات الآن.",
    retry: "إعادة المحاولة",
    loading: "جارٍ التحميل",
    idle: "سنعود إلى الرئيسية خلال لحظات. المس الشاشة للبقاء.",
    stay: "البقاء",
    homePage: {
      experiences: "التجارب",
      kicker: "تجربة جولدكم",
      headline: "اكتشف عالم الذهب",
      intro: "جولدكم منصة عُمانية لشراء الذهب وامتلاكه بالجرام، بأسعار مباشرة من السوق.",
      bar: "سبيكة جولدكم، ١٠٠ جرام",
      choose: "اختر تجربتك",
      maze: "متاهة الذهب",
      mazeLead: "اعبر المتاهة وسجّل زمنك وترتيبك.",
      journey: "رحلة اقتناء الذهب",
      journeyLead: "حدّد هدفك وشاهد السبائك تتراكم.",
      invest: "محاكاة الاستثمار",
      investLead: "كم كان سيساوي ادخار الجرامات حتى اليوم؟",
      prices: "سعر الذهب الآن",
      buy: "شراء",
      sell: "بيع",
      karat: "عيار",
      perGram: "للجرام",
      refresh: "تحديث تلقائي خلال {count} {unit}",
      unitSecond: "ثانية",
      unitTwoSeconds: "ثانيتين",
      unitSeconds: "ثوانٍ",
      updated: "آخر تحديث",
      source: "المصدر",
      download: "حمّل تطبيق جولدكم",
      ios: "آب ستور",
      android: "جوجل بلاي",
      qr: "رمز تحميل التطبيق",
      knowledge: "المعرفة الشرعية",
      knowledgeLead: "أسئلة عن القبض، الزكاة، وضوابط البيع.",
      winners: "عرض الفائزين",
      close: "إغلاق",
    },
    sharia: {
      title: "المعرفة الشرعية",
      lead: "إجابات مختصرة عن تملك الذهب: القبض، التخصيص، الزكاة، التخزين، والبيع.",
      topicsLabel: "موضوعات المعرفة الشرعية",
      topics: {
        possession: "القبض",
        allocation: "التخصيص",
        zakat: "الزكاة",
        storage: "التخزين",
        sale: "ضوابط البيع",
      },
      entries: {
        possession: [
          {
            question: "ما المقصود بالقبض عند شراء الذهب؟",
            answer: "هو استلام الذهب فعليًا أو تخصيصه للمشتري وتمكينه من التصرف به.",
          },
          {
            question: "ما الفرق بين أن يكون لك ذهب مخصص باسمك ووزنه ورقمه التسلسلي، وبين أن يكون رصيداً عاماً غير محدد؟",
            answer: "القبض الشرعي يكون باستلام السبيكة فعليًا أو بتخصيصها لك وتمكينك من التصرف بها.",
          },
        ],
        allocation: [
          {
            question: "ما معنى أن تكون السبيكة مخصّصة لك بعينها؟",
            answer: "أي أن تكون السبيكة محددة باسمك ووزنها ورقمها التسلسلي، وتكون ملكًا لك وحدك.",
          },
          {
            question: "لو اشتريت سبيكة ذهب أونلاين، متى يتحقق القبض الشرعي وتصبح ملكيتك كاملة للتصرف بها؟",
            answer: "عند تخصيص السبيكة باسمك وتمكينك من استلامها أو التصرف بها فعليًا.",
          },
        ],
        zakat: [
          {
            question: "متى تجب الزكاة في الذهب؟",
            answer: "تجب الزكاة إذا بلغ الذهب النصاب (85 جرامًا تقريبًا) ومرّ عليه حول هجري كامل، ومقدارها 2.5%.",
          },
          {
            question: "ما الفرق بين أن يكون لك ذهب مخصص باسمك ووزنه ورقمه التسلسلي، وبين أن يكون رصيداً عاماً غير محدد؟",
            answer: "التخصيص يثبت ملكيتك لسبيكة محددة، أما الرصيد العام فلا يحدد سبيكة بعينها.",
          },
        ],
        storage: [
          {
            question: "هل يؤثر حفظ الذهب عند جهة موثوقة على ملكيتك له؟",
            answer: "لا، تبقى ملكية الذهب لصاحبه حتى لو تم حفظه لدى جهة موثوقة.",
          },
          {
            question: "لماذا يُعد التخزين الآمن والموثق عاملاً مهماً عند اقتناء السبائك لفترات طويلة؟",
            answer: "لأنه يحمي السبيكة من الفقد أو التلف ويحافظ على سلامتها وبياناتها.",
          },
        ],
        sale: [
          {
            question: "ما الضوابط التي ينبغي مراعاتها عند بيع الذهب؟",
            answer: "التأكد من عيار الذهب ووزنه، ومعرفة سعره، والالتزام بأحكام الشريعة الإسلامية.",
          },
          {
            question: "عند بيع الذهب أو شرائه مقابل النقد، ما أبرز الضوابط التي تضمن سلامة المعاملة شرعاً؟",
            answer: "يشترط التقابض الفوري، مع وضوح وزن الذهب وعياره وسعره دون تأجيل.",
          },
        ],
      },
    },
    maze: {
      title: "متاهة الذهب",
      lead: "اعبر المتاهة وسجّل زمنك وترتيبك.",
      name: "الاسم",
      phone: "رقم الهاتف",
      marketing: "أوافق على تلقي رسائل من جولدكم",
      start: "ابدأ المتاهة",
      nameError: "اكتب الاسم كاملًا.",
      phoneError: "أدخل رقم هاتف عُماني من 8 أرقام.",
      steps: "الخطوات",
      hint: "اسحب إصبعك على المتاهة، أو استخدم الأسهم.",
      move: "اتجاه الحركة",
      up: "أعلى",
      down: "أسفل",
      left: "يسار",
      right: "يمين",
      elapsed: "الوقت",
      remaining: "المتبقي",
      won: "وصلت إلى الذهب",
      lost: "انتهى الوقت قبل الوصول",
      rank: "ترتيبك",
      of: "من",
      noRank: "الترتيب يُحسب للفائزين فقط",
      board: "ترتيب الفائزين",
      already: "هذا الرقم لعب من قبل، ولا يمكنه اللعب مرة ثانية.",
      previous: "نتيجة المحاولة السابقة",
      playing: "لم تكتمل",
      gateLead: "اكتب اسمك ورقم هاتفك. كل رقم يلعب مرة واحدة.",
      cancel: "إلغاء",
      stop: "إيقاف",
      stopTitle: "إيقاف المحاولة؟",
      stopBody: "الإيقاف ينهي المحاولة، ولا يمكن لهذا الرقم اللعب مرة أخرى.",
      keep: "متابعة اللعب",
      stopNow: "إيقاف المحاولة",
      leaveTitle: "مغادرة المتاهة؟",
      leaveBody: "المغادرة توقف المحاولة، ولا يمكن لهذا الرقم اللعب مرة أخرى.",
      leaveNow: "مغادرة",
      stopped: "أوقفت المحاولة قبل الوصول إلى الذهب",
      emptyBoard: "لا فائزين بعد",
    },
    journey: {
      title: "رحلة اقتناء الذهب",
      lead: "اختر الهدف، وشاهد ذهبك يتراكم شهرًا بعد شهر.",
      goal: "الهدف من اقتناء الذهب",
      goals: { savings: "ادخار", gift: "هدية", wedding: "مناسبة", children: "للأبناء" },
      measure: "ماذا تحدّد كل شهر؟",
      money: "مبلغ",
      grams: "جرامات",
      monthlyMoney: "المبلغ الشهري (ر.ع.)",
      monthlyGrams: "الجرامات شهريًا",
      duration: "مدة الاقتناء",
      monthUnit: "شهر",
      totalMoney: "إجمالي المبالغ",
      totalGold: "كمية الذهب التقديرية",
      perMonth: "شهريًا",
      bars: "تراكم السبائك",
      after: "بعد {months} شهر",
      play: "تشغيل التراكم",
      pause: "إيقاف",
      gramUnit: "جم",
    },
    invest: {
      title: "محاكاة الاستثمار",
      lead: "ماذا لو بدأت اقتناء الذهب في الماضي؟",
      who: "المستفيد",
      me: "لنفسي",
      child: "لأبنائي",
      childName: "الاسم",
      childPlaceholder: "مثلاً: أحمد",
      start: "بداية الاستثمار",
      startMonth: "الشهر",
      startYear: "السنة",
      grams: "جرامات كل شهر",
      note: "الشراء يحسب بسعر الجرام في كل شهر، والقيمة الحالية بسعر اليوم. الأشهر الناقصة تُقدّر من أقرب سعر معروف.",
      estimated: "بعض الأشهر تقديرية لأن السعر التاريخي غير متوفر.",
      capped: "أبعد تاريخ متاح للمحاكاة هو آخر 15 سنة.",
      story: "ادخار {grams} جم شهريًا {owner} منذ {start} يجمع {total} جم، قيمتها اليوم {value}.",
      ownerMe: "لك",
      ownerChild: "لأبنائك",
      ownerNamed: "لـ {name}",
      worthToday: "القيمة الحالية التقديرية",
      profit: "الربح",
      loss: "الخسارة",
      roi: "نسبة العائد",
      months: "الأشهر",
      totalGold: "الذهب المتراكم",
      totalPaid: "تكلفة الشراء",
      gramUnit: "جم",
      chartTitle: "المسار الشهري",
      seriesValue: "قيمة الذهب",
      seriesPaid: "تكلفة الشراء",
      chartSummary: "منحنى قيمة الذهب مقارنة بتكلفة الشراء عبر الأشهر.",
      tableTitle: "ملخص سنوي",
      year: "السنة",
      yearGrams: "جرامات",
      yearPaid: "التكلفة",
      yearValue: "القيمة",
      tooltipValue: "قيمة الذهب",
      tooltipPaid: "تكلفة الشراء",
    },
    admin: {
      loginTitle: "دخول مسؤولي النظام",
      email: "البريد",
      password: "كلمة المرور",
      signIn: "دخول",
      invalid: "بيانات الدخول غير صحيحة.",
      signOut: "خروج",
      nav: "أقسام لوحة التحكم",
      dashboard: "المؤشرات",
      participants: "المشاركون",
      game: "اللعبة",
      prices: "أسعار الذهب",
      content: "المحتوى",
      settings: "الإعدادات",
      visitors: "الزوار",
      views: "زيارات الرئيسية",
      mazeFinished: "محاولات مكتملة",
      mazeWon: "فائزون",
      journeyUses: "استخدام رحلة الاقتناء",
      investUses: "استخدام المحاكاة",
      marketingOptIn: "موافقات تسويقية",
      search: "بحث بالاسم أو الهاتف",
      export: "تصدير Excel",
      name: "الاسم",
      phone: "الهاتف",
      marketing: "تسويق",
      started: "البداية",
      finished: "النهاية",
      steps: "الخطوات",
      time: "الوقت",
      result: "النتيجة",
      rank: "الترتيب",
      won: "فوز",
      lost: "لم يكتمل",
      open: "جارٍ",
      yes: "نعم",
      no: "لا",
      empty: "لا توجد سجلات.",
      page: "صفحة",
      prev: "السابق",
      next: "التالي",
      cols: "عرض المتاهة",
      rows: "ارتفاع المتاهة",
      timeLimit: "وقت المحاولة (ثانية)",
      oneAttempt: "محاولة واحدة لكل رقم هاتف. لا يمكن رفع العدد.",
      save: "حفظ",
      saved: "تم الحفظ.",
      live: "السعر الحالي",
      history: "الأسعار التاريخية",
      addMonth: "إضافة سعر شهر",
      year: "السنة",
      month: "الشهر",
      ask: "سعر البيع للجرام",
      source: "المصدر",
      manual: "يدوي",
      remove: "حذف",
      aboutAr: "النبذة بالعربية",
      aboutEn: "النبذة بالإنجليزية",
      appUrl: "رابط رمز التطبيق",
      iosUrl: "رابط آب ستور",
      androidUrl: "رابط جوجل بلاي",
      logo: "الشعار",
      idleSeconds: "العودة التلقائية (ثانية)",
      languages: "اللغات",
      defaultLang: "اللغة الافتراضية",
      showPrices: "عرض الأسعار",
      showQr: "عرض رمز التطبيق",
      layout: "اتجاه العرض",
      layoutAuto: "تلقائي",
      layoutWide: "أفقي",
      layoutTall: "عمودي",
      privacyAr: "نص الخصوصية بالعربية",
      privacyEn: "نص الخصوصية بالإنجليزية",
      admins: "المسؤولون",
      addAdmin: "إضافة مسؤول",
      newPassword: "كلمة مرور جديدة",
      passwordOptional: "اتركها فارغة للإبقاء على الحالية",
      delete: "حذف",
      confirmDelete: "تأكيد الحذف",
      cancel: "إلغاء",
      currentList: "الحاليون",
      deletedList: "السجل",
      deletedAt: "وقت الحذف",
      participatedAt: "تاريخ المشاركة",
    },
  },
  en: {
    brand: "Goldcom",
    skip: "Skip to content",
    language: "Language",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    home: "Home",
    backHome: "Back home",
    disclaimer: "Figures are for the stand demonstration, not investment advice.",
    unavailable: "The data could not be loaded.",
    retry: "Try again",
    loading: "Loading",
    idle: "Returning home shortly. Touch the screen to stay.",
    stay: "Stay",
    homePage: {
      experiences: "Experiences",
      kicker: "The Goldcom experience",
      headline: "Discover the world of gold",
      intro: "Goldcom is an Omani platform for buying and owning gold by the gram at market prices.",
      bar: "Goldcom 100 gram bar",
      choose: "Choose your experience",
      maze: "Gold maze",
      mazeLead: "Navigate the maze and record your time and rank.",
      journey: "Gold journey",
      journeyLead: "Set your goal and watch your gold accumulate.",
      invest: "Investment simulator",
      investLead: "What would your gold savings be worth today?",
      prices: "Gold price now",
      buy: "Buy",
      sell: "Sell",
      karat: "Karat",
      perGram: "per gram",
      refresh: "Updates in {count} {unit}",
      unitSecond: "second",
      unitTwoSeconds: "seconds",
      unitSeconds: "seconds",
      updated: "Updated",
      source: "Source",
      download: "Download the Goldcom app",
      ios: "App Store",
      android: "Google Play",
      qr: "App download code",
      knowledge: "Shariah answers",
      knowledgeLead: "Possession, zakat, storage, and sale.",
      winners: "Show winners",
      close: "Close",
    },
    sharia: {
      title: "Shariah answers",
      lead: "Short answers on owning gold: possession, allocation, zakat, storage, and sale.",
      topicsLabel: "Shariah topics",
      topics: {
        possession: "Possession",
        allocation: "Allocation",
        zakat: "Zakat",
        storage: "Storage",
        sale: "Selling",
      },
      entries: {
        possession: [
          {
            question: "What does possession mean when buying gold?",
            answer: "It means physically receiving the gold, or allocating it to the buyer and enabling them to dispose of it.",
          },
          {
            question: "What is the difference between gold allocated in your name, with its weight and serial number, and an unspecified general balance?",
            answer: "Valid possession is receiving the bar physically, or allocating it to you and enabling you to dispose of it.",
          },
        ],
        allocation: [
          {
            question: "What does it mean for a bar to be allocated to you specifically?",
            answer: "The bar is identified by your name, its weight, and its serial number, and it belongs to you alone.",
          },
          {
            question: "If you buy a gold bar online, when is possession complete so you fully own it and can dispose of it?",
            answer: "When the bar is allocated in your name and you can receive it or dispose of it in practice.",
          },
        ],
        zakat: [
          {
            question: "When is zakat due on gold?",
            answer: "Zakat is due when the gold reaches the nisab (about 85 grams) and a full lunar year has passed. The rate is 2.5%.",
          },
          {
            question: "What is the difference between gold allocated in your name, with its weight and serial number, and an unspecified general balance?",
            answer: "Allocation establishes your ownership of a specific bar. A general balance does not identify a particular bar.",
          },
        ],
        storage: [
          {
            question: "Does keeping gold with a trusted party affect your ownership?",
            answer: "No. The gold remains the owner's property even when a trusted party stores it.",
          },
          {
            question: "Why does secure, documented storage matter when holding bars for a long time?",
            answer: "It protects the bar from loss or damage and preserves its condition and records.",
          },
        ],
        sale: [
          {
            question: "What should be observed when selling gold?",
            answer: "Confirm the karat and the weight, know the price, and follow Islamic rulings.",
          },
          {
            question: "When gold is bought or sold for cash, what keeps the transaction sound?",
            answer: "The exchange must be immediate, with the weight, karat, and price clear, and without deferral.",
          },
        ],
      },
    },
    maze: {
      title: "Gold maze",
      lead: "Find the gold bar and record your time.",
      name: "Name",
      phone: "Phone number",
      marketing: "I agree to hear from Goldcom",
      start: "Start the maze",
      nameError: "Enter the full name.",
      phoneError: "Enter an 8-digit Oman phone number.",
      steps: "Steps",
      hint: "Drag a finger across the maze, or use the arrows.",
      move: "Move",
      up: "Up",
      down: "Down",
      left: "Left",
      right: "Right",
      elapsed: "Time",
      remaining: "Left",
      won: "You reached the gold",
      lost: "Time ran out before the exit",
      rank: "Your rank",
      of: "of",
      noRank: "Rank is kept for finishers",
      board: "Finisher ranking",
      already: "This number has already played and cannot play again.",
      previous: "Previous result",
      playing: "Unfinished",
      gateLead: "Enter your name and phone. Each number plays once.",
      cancel: "Cancel",
      stop: "Stop",
      stopTitle: "Stop this attempt?",
      stopBody: "Stopping ends the attempt. This number cannot play again.",
      keep: "Keep playing",
      stopNow: "Stop the attempt",
      leaveTitle: "Leave the maze?",
      leaveBody: "Leaving stops this attempt. This number cannot play again.",
      leaveNow: "Leave",
      stopped: "You stopped before reaching the gold",
      emptyBoard: "No finishers yet",
    },
    journey: {
      title: "Gold journey",
      lead: "Choose a goal and watch your gold accumulate.",
      goal: "Why buy gold",
      goals: { savings: "Savings", gift: "A gift", wedding: "An occasion", children: "For my children" },
      measure: "What do you set each month?",
      money: "Amount",
      grams: "Grams",
      monthlyMoney: "Monthly amount (OMR)",
      monthlyGrams: "Grams each month",
      duration: "How long",
      monthUnit: "months",
      totalMoney: "Total amount",
      totalGold: "Estimated gold",
      perMonth: "each month",
      bars: "Bar accumulation",
      after: "After {months} months",
      play: "Play accumulation",
      pause: "Pause",
      gramUnit: "g",
    },
    invest: {
      title: "Investment simulator",
      lead: "What if you had started buying gold earlier?",
      who: "Beneficiary",
      me: "Myself",
      child: "My children",
      childName: "Name",
      childPlaceholder: "e.g. Ahmed",
      start: "Investment start",
      startMonth: "Month",
      startYear: "Year",
      grams: "Grams each month",
      note: "Each month is bought at that month's gram price. Today's price sets the current value. Missing months use the nearest known price.",
      estimated: "Some months are estimated because a historical price is missing.",
      capped: "The simulation reaches back 15 years at most.",
      story: "Saving {grams} g a month {owner} since {start} gathers {total} g, worth {value} today.",
      ownerMe: "for yourself",
      ownerChild: "for your children",
      ownerNamed: "for {name}",
      worthToday: "Estimated current value",
      profit: "Profit",
      loss: "Loss",
      roi: "Return",
      months: "Months",
      totalGold: "Gold gathered",
      totalPaid: "Purchase cost",
      gramUnit: "g",
      chartTitle: "Month by month",
      seriesValue: "Gold value",
      seriesPaid: "Purchase cost",
      chartSummary: "Gold value compared with purchase cost across the months.",
      tableTitle: "Yearly summary",
      year: "Year",
      yearGrams: "Grams",
      yearPaid: "Cost",
      yearValue: "Value",
      tooltipValue: "Gold value",
      tooltipPaid: "Purchase cost",
    },
    admin: {
      loginTitle: "Staff sign in",
      email: "Email",
      password: "Password",
      signIn: "Sign in",
      invalid: "Those sign-in details are not correct.",
      signOut: "Sign out",
      nav: "Admin sections",
      dashboard: "Dashboard",
      participants: "Participants",
      game: "Game",
      prices: "Gold prices",
      content: "Content",
      settings: "Settings",
      visitors: "Visitors",
      views: "Home views",
      mazeFinished: "Finished attempts",
      mazeWon: "Winners",
      journeyUses: "Journey uses",
      investUses: "Simulator uses",
      marketingOptIn: "Marketing opt-ins",
      search: "Search name or phone",
      export: "Export Excel",
      name: "Name",
      phone: "Phone",
      marketing: "Marketing",
      started: "Started",
      finished: "Finished",
      steps: "Steps",
      time: "Time",
      result: "Result",
      rank: "Rank",
      won: "Won",
      lost: "Unfinished",
      open: "In play",
      yes: "Yes",
      no: "No",
      empty: "No records.",
      page: "Page",
      prev: "Previous",
      next: "Next",
      cols: "Maze width",
      rows: "Maze height",
      timeLimit: "Attempt time (seconds)",
      oneAttempt: "One attempt per phone number. This cannot be raised.",
      save: "Save",
      saved: "Saved.",
      live: "Current price",
      history: "Historical prices",
      addMonth: "Add a month price",
      year: "Year",
      month: "Month",
      ask: "Ask price per gram",
      source: "Source",
      manual: "Manual",
      remove: "Remove",
      aboutAr: "About, Arabic",
      aboutEn: "About, English",
      appUrl: "App code link",
      iosUrl: "App Store link",
      androidUrl: "Google Play link",
      logo: "Logo",
      idleSeconds: "Return home after (seconds)",
      languages: "Languages",
      defaultLang: "Default language",
      showPrices: "Show prices",
      showQr: "Show the app code",
      layout: "Display orientation",
      layoutAuto: "Automatic",
      layoutWide: "Landscape",
      layoutTall: "Portrait",
      privacyAr: "Privacy text, Arabic",
      privacyEn: "Privacy text, English",
      admins: "Administrators",
      addAdmin: "Add administrator",
      newPassword: "New password",
      passwordOptional: "Leave blank to keep the current password",
      delete: "Delete",
      confirmDelete: "Confirm delete",
      cancel: "Cancel",
      currentList: "Current",
      deletedList: "History",
      deletedAt: "Deleted",
      participatedAt: "Participated",
    },
  },
};

export function fill(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");
}
