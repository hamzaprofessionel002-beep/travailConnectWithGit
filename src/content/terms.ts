/**
 * Travail Connect — Conditions Générales, Sécurité & Infractions.
 * Source: PDF officiel fourni par l'équipe (FR + AR).
 * Le dialecte tunisien (ar_tn) est une adaptation pour les utilisateurs.
 */
export interface TermsContent {
  title: string;
  intro: string;
  sections: { title: string; body: string }[];
  acceptance: string;
}

export const termsByLocale: Record<"fr" | "ar" | "ar_tn" | "en", TermsContent> = {
  fr: {
    title: "Conditions Générales, Sécurité & Infractions",
    intro:
      "Travail Connect est une plateforme de mise en relation entre clients, artisans, professionnels et entreprises de services. Veuillez lire attentivement les présentes conditions avant d'utiliser l'application.",
    sections: [
      { title: "1. Objet de l'application", body: "Travail Connect facilite la recherche d'artisans, les demandes de devis, la communication et la gestion des projets." },
      { title: "2. Conditions d'inscription", body: "L'utilisateur s'engage à fournir des informations exactes, à utiliser un numéro valide et à respecter les lois. Les faux comptes et usurpations d'identité sont interdits." },
      { title: "3. Règles de sécurité", body: "Il est interdit de publier de faux services, de tromper les utilisateurs, d'utiliser des contenus offensants ou de tenter de pirater la plateforme." },
      { title: "4. Paiements et devis", body: "Travail Connect agit comme plateforme intermédiaire et ne garantit ni le paiement ni la qualité des prestations." },
      { title: "5. Responsabilité des artisans", body: "Les artisans doivent respecter leurs engagements, maintenir un comportement professionnel et réaliser les travaux annoncés." },
      { title: "6. Infractions et sanctions", body: "Les arnaques, faux profils, spams, menaces et contenus haineux sont strictement interdits. Les sanctions peuvent aller jusqu'au bannissement définitif." },
      { title: "7. Protection des données", body: "Les données des utilisateurs sont protégées et utilisées uniquement pour améliorer la sécurité et le fonctionnement de l'application." },
      { title: "8. Contenus publiés", body: "Chaque utilisateur est responsable des contenus qu'il publie. Travail Connect peut supprimer tout contenu inapproprié." },
      { title: "9. Modification des conditions", body: "Travail Connect peut modifier ces conditions afin d'améliorer la sécurité et la conformité légale." },
      { title: "10. Acceptation", body: "L'utilisation de l'application implique l'acceptation complète des présentes conditions générales." },
    ],
    acceptance: "En utilisant Travail Connect, vous acceptez l'intégralité des présentes conditions.",
  },
  ar: {
    title: "الشروط العامة والأمان والمخالفات",
    intro:
      "Travail Connect منصة تربط بين العملاء والحرفيين والمحترفين وشركات الخدمات. يُرجى قراءة هذه الشروط بعناية قبل استخدام التطبيق.",
    sections: [
      { title: "1. الهدف من التطبيق", body: "يُسهّل Travail Connect البحث عن الحرفيين، طلب عروض الأسعار، التواصل وإدارة المشاريع." },
      { title: "2. شروط التسجيل", body: "يجب على المستخدم تقديم معلومات صحيحة، استعمال رقم هاتف صالح واحترام القوانين. يُمنع إنشاء حسابات وهمية أو انتحال الشخصية." },
      { title: "3. قواعد الأمان", body: "يُمنع نشر خدمات وهمية أو الاحتيال أو استعمال صور مزيفة أو محاولة اختراق التطبيق أو نشر محتوى مسيء." },
      { title: "4. المدفوعات وعروض الأسعار", body: "لا يضمن Travail Connect عمليات الدفع أو جودة الخدمات، ويُعتبر مجرد منصة وسيطة." },
      { title: "5. مسؤولية الحرفيين", body: "يجب على الحرفيين احترام التزاماتهم، التعامل باحترافية وإنجاز الخدمات المتفق عليها." },
      { title: "6. المخالفات والعقوبات", body: "يُمنع الاحتيال والحسابات الوهمية والرسائل المزعجة وخطاب الكراهية. قد تصل العقوبات إلى الحظر النهائي." },
      { title: "7. حماية البيانات", body: "تتم حماية بيانات المستخدمين واستعمالها فقط لتحسين الأمان وتطوير خدمات التطبيق." },
      { title: "8. المحتوى المنشور", body: "كل مستخدم مسؤول عن المحتوى الذي ينشره. يحق لـ Travail Connect حذف أي محتوى غير لائق." },
      { title: "9. تعديل الشروط", body: "يمكن لـ Travail Connect تعديل هذه الشروط بهدف تحسين الأمان واحترام القوانين." },
      { title: "10. الموافقة", body: "يعني استعمال التطبيق الموافقة الكاملة على هذه الشروط والأحكام." },
    ],
    acceptance: "باستعمالك Travail Connect فإنك توافق على جميع هذه الشروط.",
  },
  ar_tn: {
    title: "الشروط متاع الاستخدام والأمان",
    intro:
      "Travail Connect أبليكاسيون يربط بين الحرفاء، الصنايعية، المحترفين والشركات. اقرا الشروط هذي قبل ما تستعمل الأبليكاسيون.",
    sections: [
      { title: "1. علاش الأبليكاسيون", body: "Travail Connect يسهّلك تلقى الصنايعية، تطلب عروض أسعار، تحاكي وتسيّر مشاريعك." },
      { title: "2. شروط التسجيل", body: "لازمك تدخل معلومات صحيحة، رقم تيليفون يخدم وتحترم القوانين. الحسابات الفايكة ممنوعة." },
      { title: "3. قواعد الأمان", body: "ممنوع تنشر خدمات فايكة، تخدع الناس، تستعمل تصاور مش متاعك ولا تحاول تخرّب الأبليكاسيون." },
      { title: "4. الخلاص وعروض الأسعار", body: "Travail Connect ما يضمنش الخلاص ولا جودة الخدمة، فقط منصّة وسيطة بينك وبين الصنايعي." },
      { title: "5. مسؤولية الصنايعية", body: "الصنايعي لازمو يحترم وعدو، يخدم بطريقة محترفة ويكمّل الخدمة كيما اتفقتو." },
      { title: "6. المخالفات والعقوبات", body: "النصب، الحسابات الفايكة، السبام، التهديد والكلام البطّال ممنوعين بالكل. ينجم يوصل العقاب لباند نهائي." },
      { title: "7. حماية المعطيات", body: "معطياتك محميّة وما تتستعملش كان باش نحسّنو الأمان وخدمة الأبليكاسيون." },
      { title: "8. المحتوى المنشور", body: "إنت مسؤول على اللي تنشرو. Travail Connect ينجم ينحّي أي محتوى غير لائق." },
      { title: "9. تعديل الشروط", body: "Travail Connect ينجم يعدّل هاذو الشروط باش يحسّن الأمان ويتبع القوانين." },
      { title: "10. الموافقة", body: "كي تستعمل الأبليكاسيون يعني إنت موافق على الشروط هاذي الكل." },
    ],
    acceptance: "كي تستعمل Travail Connect إنت موافق على هاذو الشروط الكل.",
  },
  en: {
    title: "Terms, Safety & Violations",
    intro:
      "Travail Connect is a platform connecting clients, artisans, professionals and service companies. Please read these terms carefully before using the app.",
    sections: [
      { title: "1. Purpose of the app", body: "Travail Connect facilitates finding artisans, requesting quotes, communication and project management." },
      { title: "2. Registration conditions", body: "Users must provide accurate information, use a valid phone number and comply with laws. Fake accounts and identity theft are forbidden." },
      { title: "3. Safety rules", body: "Posting fake services, deceiving users, using offensive content or attempting to hack the platform is forbidden." },
      { title: "4. Payments and quotes", body: "Travail Connect acts as an intermediary platform and does not guarantee payment or service quality." },
      { title: "5. Artisan responsibility", body: "Artisans must honor their commitments, behave professionally and deliver the agreed work." },
      { title: "6. Violations and sanctions", body: "Scams, fake profiles, spam, threats and hateful content are strictly forbidden. Sanctions may include permanent ban." },
      { title: "7. Data protection", body: "User data is protected and only used to improve the safety and operation of the app." },
      { title: "8. Published content", body: "Each user is responsible for the content they publish. Travail Connect may remove inappropriate content." },
      { title: "9. Changes to terms", body: "Travail Connect may update these terms to improve safety and legal compliance." },
      { title: "10. Acceptance", body: "Using the app implies full acceptance of these terms." },
    ],
    acceptance: "By using Travail Connect, you fully accept these terms.",
  },
};
