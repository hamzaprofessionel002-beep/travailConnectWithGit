/**
 * Travail Connect — Présentation de l'app en 3 langues :
 * - fr      : français
 * - ar      : arabe standard (Tunisie)
 * - ar_tn   : dialecte tunisien (darija)
 *
 * Structure : problèmes résolus, bénéfices clés, public cible, valeurs.
 */
export interface AppInfoBlock { title: string; quote: string }
export interface AppInfo {
  brand: string;
  tagline: string;
  mission: string;
  problems: AppInfoBlock[];
  benefits: AppInfoBlock[];
  audiences: { label: string; desc: string }[];
  values: string[];
}

export const appInfoByLocale: Record<"fr" | "ar" | "ar_tn", AppInfo> = {
  fr: {
    brand: "Travail Connect",
    tagline: "La plateforme tunisienne qui connecte artisans, entreprises et clients.",
    mission:
      "Faciliter la mise en relation entre les clients et les artisans qualifiés en Tunisie, et donner aux professionnels les outils pour développer leur activité.",
    problems: [
      { title: "Difficile de trouver un artisan fiable", quote: "À chaque besoin, on demande aux amis ou aux voisins, et parfois on ne trouve personne ou le travail n'est pas à la hauteur." },
      { title: "Les artisans peinent à trouver de nouveaux clients", quote: "Beaucoup d'artisans compétents n'ont pas où exposer leurs services ni comment atteindre de nouveaux clients." },
      { title: "Perte de temps en recherche et comparaison", quote: "On passe des heures à chercher, comparer prix et services avant de trouver la bonne personne." },
    ],
    benefits: [
      { title: "Trouvez le service dont vous avez besoin en quelques minutes", quote: "Publiez votre demande et laissez les artisans vous contacter directement, simplement." },
      { title: "Multipliez vos opportunités et touchez plus de clients", quote: "Créez un profil professionnel et faites voir vos services à des milliers de clients." },
      { title: "Tout dans une seule application", quote: "Demandes, devis, messages, avis et suivi des prestations — tout au même endroit." },
    ],
    audiences: [
      { label: "Clients", desc: "Trouvez rapidement le bon professionnel près de chez vous." },
      { label: "Artisans", desc: "Boostez votre visibilité et recevez des demandes ciblées." },
      { label: "Entreprises", desc: "Présentez votre vitrine pro et répondez aux appels d'offres." },
    ],
    values: ["Confiance", "Proximité", "Transparence", "Qualité"],
  },
  ar: {
    brand: "Travail Connect",
    tagline: "المنصة التونسية التي تربط الحرفيين، الشركات والعملاء.",
    mission:
      "تسهيل التواصل بين العملاء والحرفيين المؤهلين في تونس، وتمكين المحترفين من أدوات تطوير نشاطهم.",
    problems: [
      { title: "صعوبة إيجاد حرفي موثوق", quote: "في كل مرة نسأل الأصدقاء أو الجيران لإيجاد حرفي جيد، وأحياناً لا يأتي أو خدمته غير جيدة." },
      { title: "يجد الحرفي صعوبة في إيجاد عملاء جدد", quote: "العديد من الحرفيين يعملون بإتقان لكن ليس لديهم مكان للتعريف بخدماتهم أو الوصول إلى عملاء جدد." },
      { title: "ضياع الوقت في البحث والمقارنة", quote: "تقضي ساعات في البحث والمقارنة بين الأسعار والخدمات قبل أن تجد الشخص المناسب." },
    ],
    benefits: [
      { title: "احصل على الخدمة التي تحتاجها في دقائق", quote: "انشر طلبك ودع الحرفيين يتواصلون معك مباشرة بكل سهولة." },
      { title: "زد فرصك وصل إلى عملاء أكثر", quote: "أنشئ ملفاً احترافياً ودع آلاف العملاء يرون خدماتك." },
      { title: "كل شيء في تطبيق واحد", quote: "طلبات، عروض، محادثات، تقييمات ومتابعة الخدمات كلها في مكان واحد." },
    ],
    audiences: [
      { label: "العملاء", desc: "ابحث بسرعة عن المحترف المناسب بقربك." },
      { label: "الحرفيون", desc: "زد ظهورك واحصل على طلبات موجّهة." },
      { label: "الشركات", desc: "اعرض واجهتك الاحترافية ورد على طلبات العروض." },
    ],
    values: ["الثقة", "القرب", "الشفافية", "الجودة"],
  },
  ar_tn: {
    brand: "Travail Connect",
    tagline: "الأبليكاسيون التونسي اللي يربط الصنايعية، الشركات والحرفاء.",
    mission: "نسهّلو التواصل بين الحرفاء والصنايعية المحترفين في تونس، ونعطيو للمحترفين الأدوات باش يكبّرو خدمتهم.",
    problems: [
      { title: "صعيب تلقى حرفي مضمون", quote: "كل مرة تسأل صحابك ولا جيرانك باش تلقى حرفي باهي، وفي الأخير يمكن ما يجيش ولا الخدمة متاعو موش مليحة." },
      { title: "الحرفي يلقى صعوبة باش يجيب حريف جديد", quote: "برشة حرفيين يخدمو مليح أما ما عندهمش وين يعرّفو بخدماتهم ولا كيفاش يوصلو لحرفاء جدد." },
      { title: "ضياع الوقت في البحث والمقارنة", quote: "تقعد ساعات تقلب وتسأل على الأسعار والخدمات قبل ما تلقى الشخص المناسب." },
    ],
    benefits: [
      { title: "تلقى الخدمة اللي تحتاجها في دقائق", quote: "انشر طلبك وخلي الحرفيين يتواصلو معاك مباشرة بكل سهولة." },
      { title: "زيد فرص خدمتك ووصل لحرفاء أكثر", quote: "اعمل بروفيل احترافي وخلّي آلاف الحرفاء يشوفو خدماتك." },
      { title: "كل شيء في تطبيق واحد", quote: "طلبات، عروض، محادثات، تقييمات ومتابعة الخدمة الكلها في بلاصة وحدة." },
    ],
    audiences: [
      { label: "الحرفاء", desc: "لقا فيسع الصنايعي الباهي القريب منّك." },
      { label: "الصنايعية", desc: "زيد ظهورك واقبل طلبات موجّهة ليك." },
      { label: "الشركات", desc: "اعرض الواجهة متاعك ورد على طلبات العروض." },
    ],
    values: ["الثقة", "القرب", "الشفافية", "الجودة"],
  },
};
