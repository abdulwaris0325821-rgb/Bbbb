import { Language } from './types';

export const LANGUAGES: { code: Language; label: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ur', label: 'اردو', dir: 'rtl' },
  { code: 'ps', label: 'پښتو', dir: 'rtl' },
];

type TranslationKey =
  | 'brand'
  | 'courses'
  | 'gallery'
  | 'timetable'
  | 'notices'
  | 'portal'
  | 'apply'
  | 'orderCert'
  | 'adminLogin'
  | 'adminPanel'
  | 'logout'
  | 'backToSite'
  | 'heroTitle'
  | 'heroSubtitle'
  | 'applyOnline'
  | 'checkPortal'
  | 'enrolledStudents'
  | 'activeCourses'
  | 'weeklyClasses'
  | 'monthlyFee'
  | 'ourCourses'
  | 'ourCoursesSub'
  | 'campusGallery'
  | 'campusGallerySub'
  | 'classTimetable'
  | 'classTimetableSub'
  | 'noticeBoard'
  | 'noticeBoardSub'
  | 'locationContact'
  | 'locationContactSub'
  | 'openMap'
  | 'footerRights'
  | 'dashboard'
  | 'students'
  | 'attendance'
  | 'fees'
  | 'idCards'
  | 'certificates'
  | 'results'
  | 'admissions'
  | 'teachers'
  | 'finance'
  | 'reports'
  | 'whatsapp'
  | 'backup'
  | 'gasExport'
  | 'totalStudents'
  | 'todayPresent'
  | 'todayAbsent'
  | 'feeReceived'
  | 'feeRemaining'
  | 'certOrders'
  | 'totalIncome'
  | 'totalExpense'
  | 'netProfit'
  | 'searchPlaceholder'
  | 'allCourses'
  | 'allClasses'
  | 'print'
  | 'add'
  | 'edit'
  | 'delete'
  | 'save'
  | 'cancel'
  | 'darkMode'
  | 'lightMode'
  | 'studentPortalTitle'
  | 'studentPortalSub'
  | 'enterStudentId'
  | 'checkRecord'
  | 'onlineAdmissionTitle'
  | 'onlineAdmissionSub'
  | 'submitApplication'
  | 'certRegTitle'
  | 'certRegSub'
  | 'submitOrder'
  | 'loginTitle'
  | 'loginSub'
  | 'password'
  | 'signIn'
  | 'invalidPassword'
  | 'present'
  | 'absent'
  | 'paid'
  | 'remaining'
  | 'feeBring'
  | 'feeNotBring'
  | 'enrollNow'
  | 'allDays'
  | 'pin';

export const TRANSLATIONS: Record<Language, Record<TranslationKey, string>> = {
  en: {
    brand: 'Burhan Computer Academy',
    courses: 'Courses',
    gallery: 'Gallery',
    timetable: 'Timetable',
    notices: 'Notices',
    portal: 'Student Portal',
    apply: 'Apply Online',
    orderCert: 'Certificates',
    adminLogin: 'Admin Login',
    adminPanel: 'Admin Panel',
    logout: 'Logout',
    backToSite: 'Public Website',
    heroTitle: 'Practical computer training for modern careers',
    heroSubtitle: 'Hands-on instruction in Basic Computer, DIT, Graphic Designing, Video Editing, English, and Web Development with verified certificates and daily attendance tracking.',
    applyOnline: 'Apply for Admission',
    checkPortal: 'Open Student Portal',
    enrolledStudents: 'Enrolled Students',
    activeCourses: 'Career Courses',
    weeklyClasses: 'Weekly Sessions',
    monthlyFee: 'Fee',
    ourCourses: 'Courses & Tuition Fees',
    ourCoursesSub: 'Structured lab-based programs with small batches and personal instructor feedback.',
    campusGallery: 'Campus & Labs',
    campusGallerySub: 'Inside our training workstations, collaborative sessions, and graduation ceremonies.',
    classTimetable: 'Class Timetable',
    classTimetableSub: 'Live schedule updated directly from the administration panel.',
    noticeBoard: 'Notice Board',
    noticeBoardSub: 'Official announcements regarding exams, holidays, and new batch admissions.',
    locationContact: 'Location & Contact',
    locationContactSub: 'Visit our campus desk during working hours or message us on WhatsApp.',
    openMap: 'Open in Google Maps',
    footerRights: 'All rights reserved.',
    dashboard: 'Dashboard',
    students: 'Students',
    attendance: 'Attendance P/A',
    fees: 'Fees & Receipts',
    idCards: 'ID Cards',
    certificates: 'Certificates',
    results: 'Results & Marks',
    admissions: 'Admissions',
    teachers: 'Teachers',
    finance: 'Income / Expense',
    reports: 'Monthly Reports',
    whatsapp: 'WhatsApp Broadcast',
    backup: 'Backup & Settings',
    gasExport: 'Apps Script & ZIP',
    totalStudents: 'Total Students',
    todayPresent: 'Today Present',
    todayAbsent: 'Today Absent',
    feeReceived: 'Fee Received',
    feeRemaining: 'Fee Remaining',
    certOrders: 'Certificate Orders',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expense',
    netProfit: 'Net Profit',
    searchPlaceholder: 'Search by name, ID, or father name...',
    allCourses: 'All Courses',
    allClasses: 'All Classes',
    print: 'Print',
    add: 'Add New',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    studentPortalTitle: 'Student Portal',
    studentPortalSub: 'Enter your Student ID (for example BCA-1001) to view attendance, remaining fees, results, and class schedule.',
    enterStudentId: 'Enter Student ID (e.g., BCA-1001)',
    checkRecord: 'Check Record',
    onlineAdmissionTitle: 'Online Admission Form',
    onlineAdmissionSub: 'Submit your details below. Our admin office will review and confirm your seat via WhatsApp.',
    submitApplication: 'Submit Admission Form',
    certRegTitle: 'Certificate Registration',
    certRegSub: 'Order your course completion or diploma certificate from anywhere. Track status and receive WhatsApp confirmation when ready.',
    submitOrder: 'Submit Certificate Order',
    loginTitle: 'Admin Sign In',
    loginSub: 'Enter the administrator password to access academy records and management tools.',
    password: 'Password',
    signIn: 'Sign In',
    invalidPassword: 'Incorrect password. Please try again.',
    present: 'Present',
    absent: 'Absent',
    paid: 'Paid',
    remaining: 'Remaining',
    feeBring: 'Fee Bring',
    feeNotBring: 'Fee Not Bring',
    enrollNow: 'Enroll Now',
    allDays: 'All Days',
    pin: 'Pinned',
  },
  ur: {
    brand: 'برہان کمپیوٹر اکیڈمی',
    courses: 'کورسز',
    gallery: 'گیلری',
    timetable: 'ٹائم ٹیبل',
    notices: 'نوٹس بورڈ',
    portal: 'اسٹوڈنٹ پورٹل',
    apply: 'آن لائن داخلہ',
    orderCert: 'سرٹیفکیٹ',
    adminLogin: 'ایڈمن لاگ ان',
    adminPanel: 'ایڈمن پینل',
    logout: 'لاگ آؤٹ',
    backToSite: 'ویب سائٹ دیکھیں',
    heroTitle: 'جدید کیریئر کے لیے عملی کمپیوٹر تربیت',
    heroSubtitle: 'بیسک کمپیوٹر، ڈی آئی ٹی، گرافک ڈیزائننگ، ویڈیو ایڈیٹنگ، انگلش اور ویب ڈویلپمنٹ کے عملی کورسز، تصدیق شدہ سرٹیفکیٹ اور روزانہ حاضری نظام کے ساتھ۔',
    applyOnline: 'داخلے کے لیے اپلائی کریں',
    checkPortal: 'اسٹوڈنٹ پورٹل کھولیں',
    enrolledStudents: 'کل طلبہ',
    activeCourses: 'کیریئر کورسز',
    weeklyClasses: 'ہفتہ وار کلاسز',
    monthlyFee: 'فیس',
    ourCourses: 'کورسز اور فیس کی تفصیل',
    ourCoursesSub: 'چھوٹے بیچز اور ذاتی رہنمائی کے ساتھ لیب میں عملی تربیت۔',
    campusGallery: 'کیمپس اور لیبز',
    campusGallerySub: 'ہماری کمپیوٹر لیبز، عملی کلاسز اور تقسیم اسناد کی جھلکیاں۔',
    classTimetable: 'کلاس ٹائم ٹیبل',
    classTimetableSub: 'ایڈمن پینل سے براہ راست اپ ڈیٹ ہونے والا شیڈول۔',
    noticeBoard: 'نوٹس بورڈ',
    noticeBoardSub: 'امتحانات، چھٹیوں اور نئے داخلوں سے متعلق سرکاری اعلانات۔',
    locationContact: 'مقام اور رابطہ',
    locationContactSub: 'اوقات کار میں ہمارے کیمپس تشریف لائیں یا واٹس ایپ پر رابطہ کریں۔',
    openMap: 'گوگل میپس میں دیکھیں',
    footerRights: 'جملہ حقوق محفوظ ہیں۔',
    dashboard: 'ڈیش بورڈ',
    students: 'طلبہ کا انتظام',
    attendance: 'حاضری P/A',
    fees: 'فیس اور رسیدیں',
    idCards: 'شناختی کارڈز',
    certificates: 'سرٹیفکیٹس',
    results: 'رزلٹ اور نمبر',
    admissions: 'آن لائن داخلے',
    teachers: 'اساتذہ کا انتظام',
    finance: 'آمدنی و اخراجات',
    reports: 'ماہانہ رپورٹس',
    whatsapp: 'واٹس ایپ براڈکاسٹ',
    backup: 'بیک اپ اور سیٹنگز',
    gasExport: 'ایپس اسکرپٹ اور ZIP',
    totalStudents: 'کل طلبہ',
    todayPresent: 'آج حاضر',
    todayAbsent: 'آج غیر حاضر',
    feeReceived: 'وصول شدہ فیس',
    feeRemaining: 'بقایا فیس',
    certOrders: 'سرٹیفکیٹ آرڈرز',
    totalIncome: 'کل آمدنی',
    totalExpense: 'کل اخراجات',
    netProfit: 'خالص منافع',
    searchPlaceholder: 'نام، آئی ڈی یا والد کے نام سے تلاش کریں...',
    allCourses: 'تمام کورسز',
    allClasses: 'تمام کلاسز',
    print: 'پرنٹ کریں',
    add: 'نیا شامل کریں',
    edit: 'ترمیم',
    delete: 'حذف',
    save: 'محفوظ کریں',
    cancel: 'منسوخ کریں',
    darkMode: 'ڈارک موڈ',
    lightMode: 'لائٹ موڈ',
    studentPortalTitle: 'اسٹوڈنٹ پورٹل',
    studentPortalSub: 'اپنی حاضری، بقایا فیس، رزلٹ اور ٹائم ٹیبل دیکھنے کے لیے اپنی اسٹوڈنٹ آئی ڈی درج کریں۔',
    enterStudentId: 'اسٹوڈنٹ آئی ڈی درج کریں (مثلاً BCA-1001)',
    checkRecord: 'ریکارڈ دیکھیں',
    onlineAdmissionTitle: 'آن لائن داخلہ فارم',
    onlineAdmissionSub: 'اپنی معلومات نیچے درج کریں۔ ایڈمن آفس واٹس ایپ کے ذریعے تصدیق کرے گا۔',
    submitApplication: 'داخلہ فارم جمع کروائیں',
    certRegTitle: 'سرٹیفکیٹ رجسٹریشن',
    certRegSub: 'کہیں سے بھی اپنا کورس سرٹیفکیٹ آرڈر کریں۔ تیار ہونے پر واٹس ایپ اطلاع ملے گی۔',
    submitOrder: 'سرٹیفکیٹ آرڈر جمع کروائیں',
    loginTitle: 'ایڈمن لاگ ان',
    loginSub: 'اکیڈمی کے تمام ڈیٹا تک رسائی کے لیے ایڈمن پاس ورڈ درج کریں۔',
    password: 'پاس ورڈ',
    signIn: 'لاگ ان کریں',
    invalidPassword: 'غلط پاس ورڈ، دوبارہ کوشش کریں۔',
    present: 'حاضر',
    absent: 'غیر حاضر',
    paid: 'ادا شدہ',
    remaining: 'بقایا',
    feeBring: 'فیس لائے',
    feeNotBring: 'فیس نہیں لائے',
    enrollNow: 'داخلہ لیں',
    allDays: 'تمام دن',
    pin: 'اہم',
  },
  ps: {
    brand: 'برهان کمپیوټر اکاډمي',
    courses: 'کورسونه',
    gallery: 'ګالري',
    timetable: 'ټایم ټیبل',
    notices: 'اعلانات',
    portal: 'د زده کوونکو پورټل',
    apply: 'آنلاین داخله',
    orderCert: 'سرټیفکیټ',
    adminLogin: 'اډمین ننوتل',
    adminPanel: 'اډمین پینل',
    logout: 'وتل',
    backToSite: 'اصلي ویب پاڼه',
    heroTitle: 'د عصري مسلکونو لپاره عملي کمپیوټر زده کړې',
    heroSubtitle: 'بیسک کمپیوټر، ډي آی ټي، ګرافیک ډیزایننګ، ویډیو ایډیټنګ، انګلیسي او ویب ډویلپمنټ د تصدیق شوي سند او ورځنۍ حاضري سیسټم سره.',
    applyOnline: 'د داخلې غوښتنه',
    checkPortal: 'د زده کوونکو پورټل',
    enrolledStudents: 'ټول زده کوونکي',
    activeCourses: 'مسلکي کورسونه',
    weeklyClasses: 'اونیز ټولګي',
    monthlyFee: 'فیس',
    ourCourses: 'کورسونه او فیسونه',
    ourCoursesSub: 'په کوچنیو ګروپونو کې عملي او لابراتواري روزنه.',
    campusGallery: 'اکاډمي او لابراتوار',
    campusGallerySub: 'زموږ د کمپیوټر لابراتوار، ټولګیو او فراغت انځورونه.',
    classTimetable: 'د ټولګیو مهالویش',
    classTimetableSub: 'د اډمین پینل څخه مستقیم تازه شوی مهالویش.',
    noticeBoard: 'د اعلانونو تخته',
    noticeBoardSub: 'د ازموینو، رخصتیو او نویو داخلو رسمي خبرتیاوې.',
    locationContact: 'پته او اړیکه',
    locationContactSub: 'په رسمي وخت کې زموږ دفتر ته راشئ یا په واټساپ اړیکه ونیسئ.',
    openMap: 'په ګوګل میپ کې وګورئ',
    footerRights: 'ټول حقونه خوندي دي.',
    dashboard: 'ډشبورډ',
    students: 'زده کوونکي',
    attendance: 'حاضري P/A',
    fees: 'فیس او رسیدونه',
    idCards: 'پیژند کارتونه',
    certificates: 'سرټیفکیټونه',
    results: 'پایلې او نمرې',
    admissions: 'داخلې',
    teachers: 'ښوونکي',
    finance: 'عاید او لګښت',
    reports: 'میاشتني راپورونه',
    whatsapp: 'واټساپ پیغامونه',
    backup: 'بیک اپ او تنظیمات',
    gasExport: 'ایپس سکرپټ او ZIP',
    totalStudents: 'ټول زده کوونکي',
    todayPresent: 'نن حاضر',
    todayAbsent: 'نن غیر حاضر',
    feeReceived: 'وصول شوی فیس',
    feeRemaining: 'پاتې فیس',
    certOrders: 'د سند غوښتنې',
    totalIncome: 'ټول عاید',
    totalExpense: 'ټول لګښت',
    netProfit: 'خالصه ګټه',
    searchPlaceholder: 'د نوم، آی ډي یا پلار نوم له مخې لټون...',
    allCourses: 'ټول کورسونه',
    allClasses: 'ټول ټولګي',
    print: 'چاپ',
    add: 'نوی اضافه کول',
    edit: 'سمون',
    delete: 'ړنګول',
    save: 'خوندي کول',
    cancel: 'لغوه',
    darkMode: 'تور حالت',
    lightMode: 'روښانه حالت',
    studentPortalTitle: 'د زده کوونکو پورټل',
    studentPortalSub: 'خپله حاضري، پاتې فیس، پایلې او مهالویش لیدلو لپاره خپل آی ډي داخل کړئ.',
    enterStudentId: 'زده کوونکي آی ډي (لکه BCA-1001)',
    checkRecord: 'ریکارډ وګورئ',
    onlineAdmissionTitle: 'د آنلاین داخلې فورمه',
    onlineAdmissionSub: 'خپل معلومات دلته ولیکئ. زموږ دفتر به په واټساپ کې تصدیق وکړي.',
    submitApplication: 'فورمه واستوئ',
    certRegTitle: 'د سرټیفکیټ ثبتول',
    certRegSub: 'له هر ځایه د خپل کورس سند وغواړئ. د چمتو کیدو پر مهال به خبر درکړو.',
    submitOrder: 'غوښتنه ثبت کړئ',
    loginTitle: 'د اډمین ننوتل',
    loginSub: 'د اکاډمۍ ټولو معلوماتو لیدلو لپاره پټنوم داخل کړئ.',
    password: 'پټنوم',
    signIn: 'ننوتل',
    invalidPassword: 'غلط پټنوم، بیا هڅه وکړئ.',
    present: 'حاضر',
    absent: 'غیر حاضر',
    paid: 'تادیه شوی',
    remaining: 'پاتې',
    feeBring: 'فیس راوړی',
    feeNotBring: 'فیس نه دی راوړی',
    enrollNow: 'داخله وکړئ',
    allDays: 'ټولې ورځې',
    pin: 'مهم',
  },
};

export function t(lang: Language, key: TranslationKey): string {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key];
}
