import type { Translations } from './en';

export const ar: Translations = {
	// --- /start command (admin) ---
	'start.admin.greeting': 'أهلاً {firstName}! 👋\n\n',
	'start.admin.body':
		'<b>بوت تحميل الوسائط — مشرف</b>\n\n' +
		'أرسل أي رابط مدعوم لتحميل الوسائط.\n\n' +
		'<b>المنصات:</b>\n' +
		'• YouTube — تحميل تلقائي للفيديو (زر 🎵 MP3 بعد التحميل)\n' +
		'• TikTok — اختيار فيديو/صوت (الصور تُحمّل تلقائياً)\n' +
		'• Facebook — اختيار HD/SD عند توفر جودات متعددة\n' +
		'• Instagram — تحميل تلقائي\n' +
		'• X — تحميل تلقائي\n' +
		'• Threads — تحميل تلقائي\n' +
		'• SoundCloud — صوت\n' +
		'• Spotify — صوت\n' +
		'• Pinterest — تحميل تلقائي\n' +
		'• GitHub — تحميل المستودع كملف ZIP (أو الملف مباشرةً)\n' +
		'• SharePoint / OneDrive — تحميل الملفات والمجلدات المشتركة (المجلدات كملف ZIP عند توفره)\n\n' +
		'<b>أوامر المشرف:</b>\n' +
		'/setchannel @username — تعيين قناة الاشتراك\n' +
		'/setfreeuses {count} — تعيين حد التحميل المجاني\n' +
		'/adminstats — عرض إحصائيات مفصلة\n' +
		'/stats — عرض إحصائيات الاستخدام\n' +
		'/footer [نص|clear] — تعيين ذيل تعليق Instagram\n' +
		'/lang — تغيير لغة البوت\n' +
		'/cancel — إلغاء الإجراء الحالي\n' +
		'/block {userId} — حظر مستخدم\n' +
		'/unblock {userId} — فك حظر مستخدم\n' +
		'/allowlist — إدارة النطاقات المسموح بها\n' +
		'/broadcast — إرسال رسالة لجميع المستخدمين\n' +
		'/help — التفاصيل الكاملة',

	// --- /start command (guest) ---
	'start.guest.body':
		'<b>بوت تحميل الوسائط</b>\n\n' +
		'أرسل رابط من أي منصة مدعومة وسأحمّل الوسائط لك.\n\n' +
		'<b>المدعومة:</b> TikTok, Instagram, X, YouTube, Facebook, Threads, SoundCloud, Spotify, Pinterest, GitHub, MediaFire, CapCut, SnackVideo, Internet Archive, Sci-Hub (أبحاث عبر DOI), SharePoint / OneDrive\n',
	'start.guest.channel_line': '\n⚡ <b>{freeUses} تحميلات مجانية</b> — ثم انضم إلى {channel} للمتابعة.\n',
	'start.guest.help_hint': '\n/help — مزيد من المعلومات',

	// --- /help command (admin) ---
	'help.admin.body':
		'<b>طريقة الاستخدام — مشرف</b>\n\n' +
		'أرسل أي رابط مدعوم. TikTok و Facebook يعرضان خيارات الجودة؛ البقية تُحمّل تلقائياً.\n\n' +
		'• <b>YouTube</b> — تحميل تلقائي للفيديو، يعرض زر 🎵 MP3\n' +
		'• <b>TikTok</b> — فيديو/صوت (الصور تتخطى الاختيار)\n' +
		'• <b>Facebook</b> — HD/SD عند توفر جودات متعددة\n' +
		'• <b>قصص Instagram</b> — أرسل رابط القصة\n' +
		'• <b>SharePoint / OneDrive</b> — الملفات والمجلدات المشتركة؛ المجلدات تصل كملف ZIP عند توفره\n' +
		'• الملفات الكبيرة (&gt;50MB) تعرض الرابط المباشر للتحميل يدوياً\n\n' +
		'<b>أوامر المشرف:</b>\n' +
		'<code>/setchannel</code> @username — إلزام المستخدمين بالانضمام لقناة بعد {freeUses} تحميلات مجانية.\n' +
		'<code>/setfreeuses</code> {count} — تغيير عدد مرات التحميل المجانية المسموح بها.\n' +
		'<code>/stats</code> أو <code>/adminstats</code> — عرض إحصائيات استخدام البوت.\n' +
		'<code>/footer</code> [نص|clear] — تعيين أو مسح ذيل تعليق Instagram.\n' +
		'<code>/lang</code> — تغيير لغة البوت.\n' +
		'<code>/cancel</code> — إلغاء عملية التحميل الحالية.\n' +
		'<code>/block</code> {userId} — حظر مستخدم من استخدام البوت.\n' +
		'<code>/unblock</code> {userId} — فك حظر مستخدم.\n' +
		'<code>/allowlist</code> — عرض وحذف النطاقات المسموح بها.\n' +
		'<code>/broadcast</code> — إرسال رسالة لجميع المستخدمين.',

	// --- /help command (guest) ---
	'help.guest.body':
		'<b>طريقة الاستخدام</b>\n\n' + 'أرسل رابط والبوت يحمّله لك.\n' + 'الملفات الكبيرة (&gt;50MB) تعرض الرابط المباشر للتحميل يدوياً.',
	'help.guest.free_tier': '\n<b>الباقة المجانية:</b> {freeUses} تحميلات — ثم انضم إلى {channel} لمتابعة استخدام البوت.',
	'help.name_prefix': '{firstName}، إليك طريقة الاستخدام:\n\n',

	// --- /cancel ---
	'cancel.done': 'ألغيت.',

	// --- text-input-handler ---
	'input.already_downloading': '⏳ جاري معالجة تحميلك، يرجى الانتظار...',
	'input.btn_cancel_download': '✖️ إلغاء',
	'input.stale_lock_done': '✅ اكتمل التحميل! أرسل الرابط مجدداً إذا كنت لا تزال بحاجة إليه.',
	'input.no_action': 'لا يوجد إجراء نشط. أرسل رابط مدعوم لتحميل الوسائط.',
	'input.fetching_post': 'جاري جلب معلومات المنشور...',
	'input.fetching_video': 'جاري جلب معلومات الفيديو...',
	'input.choose_format': '<b>{platform}</b> — اختر الصيغة:',
	'input.choose_quality': '<b>{platform}</b> — اختر الجودة:',
	'input.btn_video': 'تحميل الفيديو',
	'input.btn_audio': 'تحميل الصوت',

	// --- download-and-send ---
	'download.status': 'جاري تحميل {modeText} من {platform}...',
	'download.status_stories': 'جارٍ جلب قصص {userLink}...',
	'download.mode_audio': 'الصوت',
	'download.mode_media': 'الوسائط',
	'download.done': '✅ تم.',
	'download.done_info': 'تم. ({info})',
	'download.sent_album': 'تم إرسال {count} عناصر كألبوم.',
	'download.failed': '❌ فشل التحميل. قد يكون الرابط خاصاً أو محذوفاً أو غير مدعوم.\n<code>{url}</code>\n<i>الخطأ: {error}</i>',
	'download.youtube_live':
		'🔴 هذا بث مباشر لا يزال على الهواء، لذا لا يمكن تحميل سوى بضع ثوانٍ منه الآن.\n<code>{url}</code>\n<i>أرسل الرابط مرة أخرى بعد انتهاء البث وتجهيز يوتيوب للتسجيل.</i>',
	'download.youtube_live_maybe':
		'⏳ تعذّر جلب هذا الفيديو حالياً. إذا كان بثاً مباشراً لا يزال على الهواء فلا يمكن تحميله حتى ينتهي البث.\n<code>{url}</code>\n<i>أرسله مرة أخرى بعد انتهاء البث، أو اضغط إعادة المحاولة إن كان قد انتهى.</i>',
	'download.processing_retry':
		'⏳ لا يزال يوتيوب يعالج هذا الفيديو — قد يستغرق ذلك لحظة في المرة الأولى.\n<code>{url}</code>\n<i>اضغط إعادة المحاولة بعد بضع ثوانٍ.</i>',
	'download.delay_retry':
		'⏳ العملية استغرقت وقتاً أطول من المعتاد وانتهت مهلة التحميل.\n\nرابطك سليم — التأخير من خوادم التحميل وليس منك.\n<code>{url}</code>\n<i>اضغط 🔄 إعادة المحاولة — غالباً ما ينجح في المحاولة الثانية.</i>',
	'download.busy_retry':
		'🕒 خوادم التحميل مزدحمة حالياً، لذلك فشلت هذه المحاولة.\n\nرابطك سليم — لا مشكلة فيه.\n<code>{url}</code>\n<i>انتظر بضع ثوانٍ ثم اضغط 🔄 إعادة المحاولة.</i>',
	'download.no_media': '😕 لم يتم العثور على وسائط. قد يكون المنشور خاصاً أو محذوفاً.\n{url}',
	'download.sensitive_blocked': '🔞 هذا المنشور مصنّف كمحتوى حساس ولا يمكن تحميله.',
	'download.error': '⚠️ حدث خطأ ما. يرجى المحاولة مرة أخرى.\n{url}',
	'download.too_large': '😔 الملف أكبر من حد Telegram البالغ 50MB. استخدم الرابط أدناه للتحميل مباشرةً.',
	'download.too_large_name': '😔 عذراً {firstName}، هذا الملف يتجاوز حد 50MB في Telegram. استخدم الرابط أدناه للتحميل مباشرةً.',
	'download.too_large_limit': '😔 الملف أكبر من حد Telegram البالغ 50MB. استخدم الرابط أدناه للتحميل مباشرةً.',
	'download.too_large_limit_name': '😔 عذراً {firstName}، هذا الملف يتجاوز حد 50MB في Telegram. استخدم الرابط أدناه للتحميل مباشرةً.',
	'download.file_name': '📄 <b>الاسم:</b> {name}',
	'download.file_size': '📦 <b>الحجم:</b> {size}',
	'download.file_type': '🎞 <b>النوع:</b> {type}',
	'download.type_video': 'فيديو',
	'download.type_audio': 'صوت',
	'download.type_photo': 'صورة',
	'download.type_document': 'ملف',
	'download.copy_url_hint': 'انسخ الرابط أدناه، ثم أرسله إلى @urluploadxbot',
	'download.browser_hint': 'أو <a href="{url}">اضغط هنا</a> لتحميله مباشرةً من المتصفح.',
	'download.btn_urluploadxbot': '🤖 إرسال إلى @urluploadxbot',
	'download.btn_browser': '🌐 فتح في المتصفح',
	'download.downgraded': '⚠️ حجم {best} كان {size} — أكبر من حد تيليجرام (50 ميجابايت)، لذلك تم إرسال {picked} بدلاً منها.',
	'download.btn_mp3': '🎵 استخراج الصوت',
	'download.btn_live_photos': '🎞 الصور الحية',
	'download.btn_full_resolution': '📁 الدقة الكاملة',
	'download.live_none': 'لا توجد صور حية في هذا المنشور.',
	'download.btn_video': '🎬 تحميل الفيديو',
	'download.btn_pdf': '📄 الحصول على PDF',
	'download.btn_epub': '📖 الحصول على EPUB',
	'download.btn_more_files': '📚 ملفات أخرى ({count})',
	'download.btn_other_files': '🗂 أنواع ملفات أخرى ({count})',
	'download.btn_back': '⬅️ رجوع',
	'download.btn_other_quality': '🎚 جودة أخرى',
	'download.btn_retry': '🔄 إعادة محاولة التحميل',
	'download.btn_telegraph': '📄 إنشاء صفحة Telegraph',
	'download.telegraph_creating': '📄 جارٍ قراءة الصفحة وإنشاء صفحة Telegraph…',
	'download.telegraph_title': '📄 <b>{title}</b>',
	'download.telegraph_done': '📄 <b>{title}</b>\n\n🔗 <a href="{url}">اقرأ على Telegraph</a>',
	'download.telegraph_source': '🌐 <a href="{url}">الصفحة الأصلية</a>',
	'download.telegraph_no_content':
		'😕 لم يتم العثور على نص مقال قابل للقراءة في تلك الصفحة — قد تحتاج JavaScript أو تسجيل دخول، فلا يمكن إنشاء صفحة Telegraph منها.',
	'download.telegraph_failed': '❌ تعذّر إنشاء صفحة Telegraph. حاول مرة أخرى بعد قليل.',
	'download.btn_report_admin': '📬 الإبلاغ عن مشكلة',
	'download.contact_admin': 'تحتاج مساعدة؟ انضم لقناة الدعم @dawo5d أو تواصل مع المشرف @Daw5d.',
	'download.report_sent': '✅ تم تسجيل البلاغ.',
	'download.admin_error_report':
		'🚨 <b>تقرير تحميل فاشل</b>\n\n👤 المستخدم: {user}\n📱 المنصة: {platform}\n🔗 الرابط: <code>{url}</code>\n❌ الخطأ: <code>{error}</code>',

	// --- callbacks ---
	'callback.session_expired': '⏱ انتهت الجلسة. يرجى إرسال الرابط مجدداً للبدء من جديد.',
	'callback.cancelled': 'تم الإلغاء.',

	// --- subscription gate ---
	'gate.blocked':
		'🔒 تم الوصول للحد المجاني\\. لقد استخدمت {freeUses} تحميلات مجانية\\!\n\n' +
		'انضم لقناتنا لمتابعة التحميل:\n' +
		'👉 [t\\.me/{channelName}](https://t.me/{channelName})',
	'gate.btn_join': '📢 انضم للقناة',
	'gate.btn_verify': '✅ التحقق من الاشتراك',

	// --- subscription callbacks ---
	'gate.access_granted_alert': '✅ تم منح الوصول!',
	'gate.welcome_alert': '✅ أهلاً! يمكنك الآن استخدام البوت.',
	'gate.subscribed': '✅ *تم منح الوصول\\!*\n\nأنت مشترك في [{channel}](https://t.me/{channelName})\\.\nأرسل رابط لتحميل الوسائط\\.',
	'gate.not_joined': '⚠️ يبدو أنك لم تنضم بعد. انضم للقناة أولاً، ثم اضغط تحقق.',
	'gate.verify_failed': '⚠️ لم نتمكن من التحقق من اشتراكك. تأكد من انضمامك، ثم حاول مرة أخرى.',

	// --- bot-factory errors ---
	'error.callback': '⚠️ حدث خطأ ما. يرجى المحاولة مرة أخرى.',
	'error.general': '⚠️ حدث خطأ ما. يرجى المحاولة مرة أخرى.',
	'error.unauthorized': 'غير مصرح',

	// --- admin commands ---
	'setchannel.usage': 'الاستخدام: /setchannel @channelname',
	'setchannel.bot_info_fail': '⚠️ تعذر جلب تفاصيل البوت. يرجى المحاولة مرة أخرى.',
	'setchannel.not_admin': '⚠️ أنا في *{channel}* لكنني لست مشرفاً هناك\\.\n\n' + 'يرجى ترقيتي لمشرف في القناة، ثم حاول مرة أخرى\\.',
	'setchannel.not_found':
		'❌ تعذر العثور على القناة *{channel}* أو ليس لدي صلاحية الوصول\\.\n\n' + 'تأكد من:\n' + '1\\. القناة موجودة\n' + '2\\. أضفتني كمشرف',
	'setchannel.success':
		'✅ تم تعيين القناة المطلوبة [{channel}](https://t.me/{channelName})\\.\n\n' +
		'سيحتاج المستخدمون للانضمام إليها بعد {freeUses} تحميلات مجانية\\.',
	'setfreeuses.usage': 'الاستخدام: /setfreeuses {number}',
	'setfreeuses.success': '✅ تم تحديث حد التحميل المجاني إلى <b>{count}</b>.',
	'setfreeuses.invalid': '⚠️ يرجى إدخال رقم صحيح.',

	// --- /lang command ---
	'lang.current': '🌐 اللغة الحالية: <b>{language}</b>',
	'lang.pick': 'اختر لغتك:',
	'lang.changed': '✅ تم تغيير اللغة إلى <b>{language}</b>.',

	// --- /mode command ---
	'mode.current': '🎬 وضع التحميل المفضل: <b>{mode}</b>',
	'mode.pick': 'اختر ما يحمّله البوت عند إرسال رابط (MP3 يعمل مع يوتيوب وتيك توك فقط):',
	'mode.changed': '✅ تم تعيين وضع التحميل إلى <b>{mode}</b>. سيتم تحميل الروابط الجديدة بصيغة {mode} حيثما كان ذلك متاحاً.',
	'mode.save_failed': '⚠️ تعذّر الحفظ الآن — لم يتم تطبيق تحديث قاعدة البيانات بعد. حاول لاحقاً.',
	'mode.video': '🎬 فيديو',
	'mode.mp3': '🎵 MP3',

	// --- /stats command (admin only) ---
	'stats.header': '📊 <b>إحصائيات البوت</b>',
	'stats.start_users': '🚀 المستخدمون الذين بدأوا البوت: <b>{count}</b>',
	'stats.links': '📥 الروابط المُرسَلة: <b>{count}</b>',
	'stats.success': '✅ ناجح: <b>{count}</b> ({rate}%)',
	'stats.errors': '❌ أخطاء: <b>{count}</b>',
	'stats.users': '👥 مستخدمون نشطون: <b>{count}</b>',
	'stats.today': '📅 اليوم: <b>{links}</b> روابط · <b>{success}</b> ✅ · <b>{errors}</b> ❌',
	'stats.platforms_header': '📱 <b>أهم المنصات:</b>',
	'stats.no_data': 'لا توجد إحصائيات بعد. أرسل بعض الروابط لبدء التتبع.',
	'stats.admin_only': '🔒 هذا الأمر للمشرف فقط.',
	'stats.gate_header': '🚪 <b>بوابة الاشتراك:</b>',
	'stats.gate_shown': '🔒 عدد الحجب: <b>{count}</b>',
	'stats.gate_verified': '✅ تم التحقق: <b>{count}</b> ({rate}%)',
	'stats.gate_still_blocked': '↩️ لا يزال محجوباً: <b>{count}</b>',
	'stats.channel_subscribers': '📢 القناة: {channel} · <b>{count}</b> مشترك',
	'stats.btn_daily': '📅 يومي',
	'stats.btn_hourly': '⏰ ساعي',
	'stats.btn_history': '📋 السجل',
	'stats.btn_gate': '🚪 البوابة',
	'stats.btn_users': '👥 المستخدمون',
	'stats.btn_blocked': '🚫 المحظورون',
	'stats.btn_failed': '❌ الفاشلة',
	'stats.btn_back': '⬅️ رجوع',
	'stats.daily_header': '📅 <b>الإحصاء اليومي — آخر 7 أيام</b>',
	'stats.today_label': 'اليوم',
	'stats.yesterday_label': 'أمس',
	'stats.daily_row': '<b>{label}:</b> {links} روابط · {success} ✅ · {errors} ❌',
	'stats.daily_row_empty': '<b>{label}:</b> —',
	'stats.daily_summary': 'إجمالي 7 أيام: <b>{links}</b> رابط · <b>{success}</b> ✅ ({rate}%)',
	'stats.hourly_header': '⏰ <b>التحميلات حسب الساعة (UTC)</b>',
	'stats.hourly_peak': '🏆 الذروة: <b>{hour}:00 UTC</b> ({count} تحميل)',
	'stats.hourly_no_data': 'لا توجد بيانات ساعية بعد.',
	'stats.history_header': '📋 <b>التحميلات الأخيرة</b>',
	'stats.no_history': 'لا يوجد سجل تحميلات بعد.',
	'stats.blocked_header': '🚫 <b>المستخدمون المحظورون</b>',
	'stats.no_blocked': 'لا يوجد مستخدمون محظورون.',
	'stats.unblock_hint': '<i>استخدم /unblock {userId} لفك حظر مستخدم.</i>',
	'stats.failed_header': '❌ <b>التحميلات الفاشلة</b>',
	'stats.no_failed': 'لا توجد تحميلات فاشلة مسجّلة.',
	'stats.gate_funnel_header': '🚪 <b>مسار تحويل البوابة</b>',
	'stats.gate_funnel_shown': '🔒 عدد الحجب: <b>{count}</b>',
	'stats.gate_funnel_verified': '✅ تم التحقق: <b>{verified}</b>',
	'stats.gate_funnel_blocked': '❌ لا يزال غير مشترك: <b>{count}</b>',
	'stats.gate_funnel_rate': '📊 معدل التحويل: <b>{rate}%</b>',
	'stats.gate_today': '📅 اليوم: <b>{blocked}</b> محجوب · <b>{verified}</b> تحقق',
	'stats.gate_no_data': 'لا توجد بيانات بوابة بعد. عيّن قناة أولاً بـ /setchannel.',
	'stats.users_header': '👥 <b>نظرة عامة على المستخدمين</b>',
	'stats.users_activity': '📊 <b>حسب النشاط:</b>',
	'stats.users_active_7d': '🟢 نشط (7 أيام): <b>{count}</b>',
	'stats.users_active_30d': '🟡 حديث (30 يوم): <b>{count}</b>',
	'stats.users_inactive': '⚫ غير نشط (30+ يوم): <b>{count}</b>',
	'stats.users_power': '🏆 <b>أكثر المستخدمين نشاطاً (أفضل 10):</b>',
	'stats.users_power_row': '{rank}. {userDisplay} — {count} ✅ · {failures} ❌ · {topPlatform}',
	'stats.users_no_data': 'لا توجد بيانات مستخدمين بعد.',
	'stats.today_history_header': '📜 <b>تحميلات اليوم</b>',

	// الملخص اليومي — يرسله للمشرف كرون 23:00 بتوقيت الرياض.
	'daily_summary.header': '📊 <b>ملخص اليوم — {date}</b>',
	'daily_summary.links': '📥 روابط اليوم: <b>{links}</b>',
	'daily_summary.success': '✅ ناجح: <b>{success}</b>',
	'daily_summary.errors': '❌ فشل: <b>{errors}</b>',
	'daily_summary.new_users': '🆕 مستخدمون جدد اليوم: <b>{count}</b>',
	'daily_summary.gate': '🚪 البوابة: <b>{blocked}</b> محجوب · <b>{verified}</b> تم التحقق',
	'daily_summary.top_platforms': '📱 <b>أهم المنصات:</b>',
	'daily_summary.top_users': '👥 <b>أكثر المستخدمين:</b>',
	'daily_summary.row': '{name} — <b>{count}</b>',
	'daily_summary.top_failure': '⚠️ أكثر سبب فشل: {reason} (<b>{count}</b>)',
	'daily_summary.empty': 'لا توجد تحميلات اليوم بعد.',
	'daily_summary.total': '📈 الإجمالي: <b>{links}</b> رابط · <b>{users}</b> مستخدم',

	// --- /block & /unblock commands ---
	'block.usage': 'الاستخدام: /block {userId}',
	'block.invalid_id': '⚠️ معرّف مستخدم غير صالح. يجب أن يكون رقماً.',
	'block.success': '✅ تم حظر المستخدم <code>{userId}</code>.',
	'unblock.usage': 'الاستخدام: /unblock {userId}',
	'unblock.success': '✅ تم فك حظر المستخدم <code>{userId}</code>.',
	'unblock.not_found': '⚠️ المستخدم <code>{userId}</code> غير موجود في قائمة الحظر.',

	// --- blocked user message ---
	'input.blocked': '🚫 تم حظرك من استخدام هذا البوت.',
	'allowlist.header': '✅ <b>النطاقات المسموح بها</b>',
	'allowlist.empty': 'لا توجد نطاقات مسموح بها بعد.',
	'allowlist.removed': '🗑 تم حذف <b>{hostname}</b> من القائمة البيضاء.',
	'allowlist.not_found': '⚠️ النطاق غير موجود في القائمة البيضاء.',
	'input.blocked_domain': '🚫 هذا الرابط غير مسموح به. إذا كنت تعتقد أن هذا خطأ، اضغط الزر أدناه.',
	'input.blocked_domain_btn': '✋ الإبلاغ عن محتوى آمن',
	'input.spotify_playlist_unsupported': '🎵 قوائم التشغيل والألبومات في سبوتيفاي غير مدعومة — أرسل رابط أغنية واحدة بدلاً من ذلك.',
	'input.instagram_audio_unsupported': '🎵 صفحات الأصوات في إنستغرام غير مدعومة — أرسل ريلًا يستخدم هذا الصوت.',
	'report.sent': '✅ تم إرسال بلاغك إلى المشرف.',
	'report.admin_notify':
		'🚨 <b>بلاغ نطاق</b>\n\nالمستخدم <b>{user}</b> (ID: <code>{userId}</code>) يقول أن هذا الرابط حُظر بشكل خاطئ:\n<code>{url}</code>',

	// --- /broadcast command ---
	'broadcast.prompt': '📣 اكتب الرسالة التي تريد بثها لجميع المستخدمين.\n\nاستخدم /cancel للإلغاء.',
	'broadcast.preview': '📣 <b>معاينة البث:</b>\n\n{message}\n\n<i>هل تريد إرسال هذا لجميع المستخدمين؟</i>',
	'broadcast.btn_confirm': '✅ إرسال',
	'broadcast.btn_cancel': '❌ إلغاء',
	'broadcast.sending': '📤 جاري الإرسال لجميع المستخدمين...',
	'broadcast.done': '✅ تم إرسال الرسالة إلى <b>{sent}</b> مستخدم. <b>{failed}</b> فشل.',
	'broadcast.no_users': '⚠️ لا يوجد مستخدمون للبث إليهم بعد.',
	'broadcast.cancelled': '❌ تم إلغاء البث.',

	// --- /reply command ---
	'reply.usage': '⚠️ الاستخدام: /reply <userId> <message>',
	'reply.sent': '✅ تم تسليم الرسالة للمستخدم.',
	'reply.failed': '❌ فشل التسليم. ربما حظر المستخدم البوت.',
	'reply.invalid_id': '❌ معرّف مستخدم غير صالح.',
	'reply.prompt': '💬 اكتب ردك للمستخدم <code>{userId}</code>. سيتم إرساله عبر البوت.\n\nاستخدم /cancel للإلغاء.',
	'reply.btn': '💬 الرد على المستخدم',

	// --- /logs command ---
	'logs.header': '📋 <b>التحميلات الفاشلة الأخيرة</b>',
	'logs.empty': '✅ لا توجد إخفاقات حديثة.',

	// --- report dedup & retry ---
	'report.already_sent': '✅ تم الإبلاغ مسبقاً. المشرف على علم.',
	'report.btn_retry_for_user': '🔁 تحميل للمستخدم',
	'report.retry_done': '✅ تم إرسال الوسائط للمستخدم.',
	'report.retry_failed': '❌ فشلت إعادة المحاولة: {error}',
	'report.retry_expired': '⏱ انتهت صلاحية التقرير. اطلب من المستخدم إرسال الرابط مجدداً.',

	// --- stats platform errors ---
	'stats.platform_errors_header': '❌ <b>الأخطاء حسب المنصة:</b>',
	'stats.failed_platform_row': '  {platform} {bar} <b>{errors}</b> فشل من {attempts} ({rate}%)',
	'stats.failed_reason_row': '     ↳ {reason} ({count})',
	'stats.failed_recent_header': '📋 <b>أحدث حالات الفشل:</b>',

	// --- /story command ---
	'story.prompt':
		'📸 أرسل اسم مستخدم Instagram أو رابط قصة.\n\nأمثلة:\n<code>dawo5d</code>\n<code>@dawo5d</code>\n<code>instagram.com/stories/dawo5d/</code>',
	'story.invalid': '⚠️ لم أتمكن من العثور على اسم مستخدم Instagram. أرسل اسمًا مثل <code>dawo5d</code> أو رابط قصة.',

	// --- /footer command ---
	'footer.current': '🔖 <b>ذيل Instagram:</b>\n<code>{text}</code>',
	'footer.none': '🔖 لم يتم تعيين ذيل لـ Instagram.\n\nاستخدم <code>/footer النص</code> لتعيينه.',
	'footer.set': '✅ تم تعيين ذيل Instagram:\n<code>{text}</code>',
	'footer.cleared': '🗑 تم حذف ذيل Instagram.',
};
